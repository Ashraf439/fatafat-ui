import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { Link, Navigate, useSearchParams } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import {
  submitApplication,
  getMyApplication,
  createPaymentOrder,
  verifyPayment,
  getEntitlement,
} from "../api/onboarding";

import {
  StatusScreen,
  PipelineStepper,
  IconClock,
  IconCheck,
  IconCard,
  IconX,
  IconAlert,
} from "../components/StatusScreen";

import { Button } from "@/components/ui/button";
import { Input as TextInput } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapAddressPicker } from "../components/MapAddressPicker";
import { Loader2 } from "lucide-react";

const OnboardingContext = createContext(null);

// Matches java.time.DayOfWeek's enum names exactly — the backend binds dayOfWeek by name.
const DAYS = [
  { key: "MONDAY", label: "Monday" },
  { key: "TUESDAY", label: "Tuesday" },
  { key: "WEDNESDAY", label: "Wednesday" },
  { key: "THURSDAY", label: "Thursday" },
  { key: "FRIDAY", label: "Friday" },
  { key: "SATURDAY", label: "Saturday" },
  { key: "SUNDAY", label: "Sunday" },
];

const defaultTimingsByDay = Object.fromEntries(
  DAYS.map((d) => [d.key, { enabled: true, openTime: "09:00", closeTime: "22:00" }]),
);

const initialForm = {
  restaurantName: "",
  addressLine: "",
  city: "",
  state: "",
  pincode: "",
  // Map pin; riders are matched by distance from it, so the backend requires it.
  latitude: null,
  longitude: null,
  timingsByDay: defaultTimingsByDay,
  fssaiLicense: "",
  gstin: "",
  accountHolderName: "",
  accountNumber: "",
  ifscCode: "",
  bankName: "",
  ownerName: "",
};

/** form.timingsByDay (per-day toggle, UI-friendly) → the flat timings[] the backend expects. */
function toTimingsPayload(timingsByDay) {
  return DAYS.filter((d) => timingsByDay[d.key]?.enabled).map((d) => ({
    dayOfWeek: d.key,
    openTime: `${timingsByDay[d.key].openTime}:00`,
    closeTime: `${timingsByDay[d.key].closeTime}:00`,
  }));
}

const OnboardingProvider = ({ children }) => {
  const {account } = useAuth();
  const [searchParams] = useSearchParams();
  // Owners with a restaurant already use "Add restaurant" (→ /onboarding?new=1) to start a
  // second application instead of being bounced straight to the dashboard.
  const addAnother = searchParams.get("new") === "1";

  const [step, setStep] = useState(1);
  const [form, setForm] = useState(initialForm);

  const [application, setApplication] = useState(null);
  // Only relevant for addAnother — an owner's very first application has nothing to check yet.
  const [entitlement, setEntitlement] = useState(null); // { paid, quota, used }

  const [phase, setPhase] = useState("checking");

  const [loading, setLoading] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);

  const [apiError, setApiError] = useState("");

  /*
   * ---------------------------------------------------------
   * FETCH APPLICATION
   * ---------------------------------------------------------
   */

  const refreshApplication = async () => {
   

    try {
      setApiError("");

      if (addAnother) {
        const ent = await getEntitlement();
        setEntitlement(ent);
        // Only a paid owner has a real quota to hit (0 used >= 0 quota would otherwise be
        // true for someone who's never paid at all, wrongly blocking their very first
        // application). An unpaid owner just falls through to the normal application check
        // below, same as the non-addAnother flow.
        if (ent.paid && ent.used >= ent.quota) {
          setApplication(null);
          setPhase("limit");
          return;
        }
      }

      const result = await getMyApplication();

      // For "add restaurant": only an in-flight application (still under review, or approved
      // and awaiting payment) should block the form — a LIVE or REJECTED *latest* application
      // just means their last attempt is done, and this is a brand new one.
      const isTerminal = result && (result.status === "LIVE" || result.status === "REJECTED");
      if (!result || (addAnother && isTerminal)) {
        setApplication(null);
        setPhase("form");
        return;
      }

      setApplication(result);
      setPhase(result.status);
    } catch (error) {
      if (/404|204|not found|no content/i.test(error?.message || "")) {
        setApplication(null);
        setPhase("form");
        return;
      }

      setApiError(error?.message || "Failed to load application.");

      setPhase("error");
    }
  };

  useEffect(() => {
    refreshApplication();
  }, []);

  const next = () => {
    setStep((previous) => previous + 1);
  };

  const prev = () => {
    setStep((previous) => previous - 1);
  };

  const updateForm = (fields) => {
    setForm((previous) => ({
      ...previous,
      ...fields,
    }));
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setApiError("");

      const { timingsByDay, ...rest } = form;
      await submitApplication({ ...rest, timings: toTimingsPayload(timingsByDay) });

      await refreshApplication();
    } catch (error) {
      setApiError(error?.message || "Failed to submit application.");

      setPhase("form");
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!application?.id) {
      console.error("Application ID is missing");
      return;
    }

    try {
      setPaymentLoading(true);
      setApiError("");

      // 1. Create Razorpay order through backend
      const order = await createPaymentOrder(application.id);

      console.log("Payment order:", order);

      if (!order?.orderId || !order?.amount) {
        throw new Error("Invalid payment order received from backend");
      }

      // 2. Check Razorpay SDK
      if (!window.Razorpay) {
        throw new Error("Razorpay SDK is not loaded");
      }

      // 3. Razorpay checkout configuration
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,

        amount: Number(order.amount),

        currency: "INR",

        name: "Fatafat",

        description: "Restaurant Onboarding Fee",

        order_id: order.orderId,

        handler: async function (response) {
          console.log("Razorpay payment successful");

          console.log("Order ID:", response.razorpay_order_id);

          console.log("Payment ID:", response.razorpay_payment_id);

          console.log("Signature:", response.razorpay_signature);

          try {
            // 4. Verify payment with backend
            const verification = await verifyPayment(
              response.razorpay_order_id,
              response.razorpay_payment_id,
              response.razorpay_signature,
            );

            console.log("Payment verification:", verification);

            // 5. Reload application
            await refreshApplication();
          } catch (error) {
            console.error("Backend payment verification failed:", error);

            setApiError(error?.message || "Payment verification failed.");
          }
        },

        prefill: {
          name: account?.name || "",
          email: account?.email || "",
          contact: account?.phoneNumber || "",
        },

        notes: {
          applicationId: String(application.id),
        },

        theme: {
          color: "#CD0000",
        },

        modal: {
          ondismiss: function () {
            console.log("Razorpay checkout closed");
          },
        },
      };

      console.log("Razorpay options:", options);

      // 6. Open Razorpay
      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", function (response) {
        console.error("Razorpay payment failed:", response.error);

        setApiError(response?.error?.description || "Payment failed.");
      });

      razorpay.open();
    } catch (error) {
      console.error("Unable to start payment:", error);

      setApiError(error?.message || "Unable to start payment.");
    } finally {
      setPaymentLoading(false);
    }
  };

  return (
    <OnboardingContext.Provider
      value={{
        step,
        form,
        next,
        prev,
        updateForm,

        application,
        phase,
        entitlement,
        addAnother,

        loading,
        paymentLoading,

        apiError,

        handleSubmit,
        handlePayment,

        refreshApplication,
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
};

const STEP_LABELS = ["Restaurant", "Timings", "Compliance", "Bank"];

const StepIndicator = ({ step }) => (
  <div className="flex items-center justify-center gap-2 mb-8">
    {STEP_LABELS.map((label, index) => {
      const num = index + 1;
      const active = num === step;
      const done = num < step;
      return (
        <div key={label} className="flex items-center">
          <div
            className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-semibold transition-colors ${
              done
                ? "bg-primary text-primary-foreground"
                : active
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-foreground/50"
            }`}
          >
            {done ? "✓" : num}
          </div>
          {num !== STEP_LABELS.length && (
            <div
              className={`w-8 h-0.5 mx-1 ${
                done ? "bg-primary" : "bg-muted"
              }`}
            />
          )}
        </div>
      );
    })}
  </div>
);

const ApplicationForm = () => {
  const {
    step,
    form,
    next,
    prev,
    updateForm,
    handleSubmit,
    loading,
    apiError,
  } = useContext(OnboardingContext);

  return (
    <div className="flex justify-center py-6 sm:py-12">
      <div className="w-full max-w-xl bg-card rounded-xl shadow-sm border border-border p-8">
        <StepIndicator step={step} />

        {apiError && (
          <div
            role="alert"
            className="mb-5 px-3 py-2 rounded-lg bg-primary/10 text-primary text-sm"
          >
            {apiError}
          </div>
        )}

        {step === 1 && (
          <>
            <h1 className="text-xl font-semibold text-foreground mb-6">
              Restaurant Details
            </h1>

            <Input
              label="Restaurant Name"
              value={form.restaurantName}
              onChange={(value) => updateForm({ restaurantName: value })}
            />

            <Input
              label="Owner Name"
              value={form.ownerName}
              onChange={(value) => updateForm({ ownerName: value })}
            />

            <div className="mb-4 space-y-1.5">
              <Label>Locate on map</Label>
              <MapAddressPicker
                initialCenter={form.latitude != null ? { lat: form.latitude, lng: form.longitude } : undefined}
                initialZoom={form.latitude != null ? 16 : undefined}
                onAddressSelect={({ street, city, state, pincode, lat, lng }) =>
                  // Always keep the pin; only overwrite text fields the geocoder actually resolved.
                  updateForm({
                    latitude: Number(lat.toFixed(7)),
                    longitude: Number(lng.toFixed(7)),
                    ...(street ? { addressLine: street } : {}),
                    ...(city ? { city } : {}),
                    ...(state ? { state } : {}),
                    ...(pincode ? { pincode: pincode.replace(/\D/g, "").slice(0, 6) } : {}),
                  })
                }
              />
              {form.latitude != null ? (
                <p className="text-xs text-emerald-700">
                  Pin set at {Number(form.latitude).toFixed(5)}, {Number(form.longitude).toFixed(5)}. Drag it to
                  your exact entrance; delivery partners are sent here.
                </p>
              ) : (
                <p className="text-xs text-amber-700">
                  Search, tap the map or use your current location to drop a pin. It's required so delivery
                  partners can find you.
                </p>
              )}
            </div>

            <Input
              label="Address"
              value={form.addressLine}
              onChange={(value) => updateForm({ addressLine: value })}
            />

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="City"
                value={form.city}
                onChange={(value) => updateForm({ city: value })}
              />

              <Input
                label="State"
                value={form.state}
                onChange={(value) => updateForm({ state: value })}
              />
            </div>

            <Input
              label="Pincode"
              value={form.pincode}
              onChange={(value) => updateForm({ pincode: value })}
            />

            <Button
              type="button"
              onClick={next}
              disabled={
                !form.restaurantName ||
                form.latitude == null ||
                form.longitude == null ||
                !form.addressLine ||
                !form.city ||
                !form.state ||
                !form.pincode
              }
              className="w-full mt-2"
            >
              Next
            </Button>
          </>
        )}

        {step === 2 && (
          <>
            <h1 className="text-xl font-semibold text-foreground mb-1">
              Opening Hours
            </h1>
            <p className="text-sm text-muted-foreground mb-6">
              Set when you're open. Toggle off any day you're closed.
            </p>

            <div className="space-y-2.5 mb-2">
              {DAYS.map((day) => {
                const slot = form.timingsByDay[day.key];
                return (
                  <div
                    key={day.key}
                    className="flex items-center gap-3 rounded-lg border border-border px-3 py-2.5"
                  >
                    <button
                      type="button"
                      role="switch"
                      aria-checked={slot.enabled}
                      onClick={() =>
                        updateForm({
                          timingsByDay: {
                            ...form.timingsByDay,
                            [day.key]: { ...slot, enabled: !slot.enabled },
                          },
                        })
                      }
                      className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
                        slot.enabled ? "bg-primary" : "bg-muted"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 size-4 rounded-full bg-white transition-transform ${
                          slot.enabled ? "translate-x-4.5" : "translate-x-0.5"
                        }`}
                      />
                    </button>

                    <span className="w-24 shrink-0 text-sm font-medium text-foreground">
                      {day.label}
                    </span>

                    {slot.enabled ? (
                      <div className="flex flex-1 items-center justify-end gap-2">
                        <input
                          type="time"
                          value={slot.openTime}
                          onChange={(e) =>
                            updateForm({
                              timingsByDay: {
                                ...form.timingsByDay,
                                [day.key]: { ...slot, openTime: e.target.value },
                              },
                            })
                          }
                          className="rounded-md border border-border bg-background px-2 py-1 text-sm"
                        />
                        <span className="text-xs text-muted-foreground">to</span>
                        <input
                          type="time"
                          value={slot.closeTime}
                          onChange={(e) =>
                            updateForm({
                              timingsByDay: {
                                ...form.timingsByDay,
                                [day.key]: { ...slot, closeTime: e.target.value },
                              },
                            })
                          }
                          className="rounded-md border border-border bg-background px-2 py-1 text-sm"
                        />
                      </div>
                    ) : (
                      <span className="flex-1 text-right text-sm text-muted-foreground">Closed</span>
                    )}
                  </div>
                );
              })}
            </div>

            {(() => {
              const enabledDays = DAYS.filter((d) => form.timingsByDay[d.key].enabled);
              const hasInvalidRange = enabledDays.some(
                (d) => form.timingsByDay[d.key].openTime >= form.timingsByDay[d.key].closeTime,
              );
              return (
                <>
                  {hasInvalidRange && (
                    <p className="mt-2 text-xs text-destructive">
                      Opening time must be before closing time for every open day.
                    </p>
                  )}
                  <div className="flex justify-between mt-6">
                    <Button type="button" variant="outline" onClick={prev}>
                      Back
                    </Button>
                    <Button
                      type="button"
                      onClick={next}
                      disabled={enabledDays.length === 0 || hasInvalidRange}
                    >
                      Next
                    </Button>
                  </div>
                </>
              );
            })()}
          </>
        )}

        {step === 3 && (
          <>
            <h1 className="text-xl font-semibold text-foreground mb-6">
              Compliance Details
            </h1>

            <Input
              label="FSSAI License"
              value={form.fssaiLicense}
              onChange={(value) => updateForm({ fssaiLicense: value })}
            />

            <Input
              label="GSTIN"
              value={form.gstin}
              onChange={(value) => updateForm({ gstin: value })}
            />

            <div className="flex justify-between mt-6">
              <Button type="button" variant="outline" onClick={prev}>
                Back
              </Button>

              <Button
                type="button"
                onClick={next}
                disabled={!form.fssaiLicense || !form.gstin}
              >
                Next
              </Button>
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <h1 className="text-xl font-semibold text-foreground mb-6">
              Bank Details
            </h1>

            <Input
              label="Account Holder Name"
              value={form.accountHolderName}
              onChange={(value) => updateForm({ accountHolderName: value })}
            />

            <Input
              label="Account Number"
              value={form.accountNumber}
              onChange={(value) => updateForm({ accountNumber: value })}
            />

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="IFSC Code"
                value={form.ifscCode}
                onChange={(value) => updateForm({ ifscCode: value })}
              />

              <Input
                label="Bank Name"
                value={form.bankName}
                onChange={(value) => updateForm({ bankName: value })}
              />
            </div>

            <div className="flex justify-between mt-6">
              <Button type="button" variant="outline" onClick={prev} disabled={loading}>
                Back
              </Button>

              <Button
                type="button"
                onClick={handleSubmit}
                disabled={
                  loading ||
                  !form.accountHolderName ||
                  !form.accountNumber ||
                  !form.ifscCode ||
                  !form.bankName
                }
              >
                {loading ? "Submitting…" : "Submit Application"}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const Input = ({ label, value, onChange }) => {
  return (
    <div className="mb-4 space-y-1.5">
      <Label>{label}</Label>
      <TextInput value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
};

const applicationMeta = (application) => {
  const meta = [];
  if (application?.id) {
    meta.push({ label: "Ref", value: `#${application.id}` });
  }
  if (application?.createdAt) {
    meta.push({
      label: "Submitted",
      value: new Date(application.createdAt).toLocaleDateString(),
    });
  }
  return meta;
};

const ApplicationStatus = () => {
  const { application, apiError, handlePayment, paymentLoading } =
    useContext(OnboardingContext);

  if (!application) {
    return null;
  }

  if (application.status === "UNDER_REVIEW") {
    return (
      <StatusScreen
        icon={<IconClock />}
        tone="neutral"
        eyebrow="Application status"
        title="Under review"
        message="Your application is with our onboarding team. We'll notify you by email as soon as a decision is made — this usually takes 1–2 business days."
        meta={applicationMeta(application)}
        fullPage={false}
      >
        <PipelineStepper currentStage="UNDER_REVIEW" />
      </StatusScreen>
    );
  }

  if (application.status === "APPROVED_PENDING_PAYMENT") {
    return (
      <StatusScreen
        icon={<IconCard />}
        tone="accent"
        eyebrow="Application status"
        title="Approved — payment required"
        message="Your restaurant has been approved. Complete the one-time onboarding fee to activate your account."
        meta={applicationMeta(application)}
        error={apiError}
        fullPage={false}
      >
        <PipelineStepper currentStage="APPROVED_PENDING_PAYMENT" />

        <Button type="button" onClick={handlePayment} disabled={paymentLoading} className="w-full mt-6" size="lg">
          {paymentLoading ? "Opening payment…" : "Pay onboarding fee"}
        </Button>
      </StatusScreen>
    );
  }

  if (application.status === "LIVE") {
    return <Navigate to="/dashboard" replace />;
  }

  if (application.status === "REJECTED") {
    return (
      <StatusScreen
        icon={<IconX />}
        tone="danger"
        eyebrow="Application status"
        title="Application rejected"
        message={
          application.rejectionReason ||
          "Your application did not meet our onboarding requirements."
        }
        meta={applicationMeta(application)}
        fullPage={false}
      >
        <PipelineStepper currentStage="UNDER_REVIEW" rejected />
      </StatusScreen>
    );
  }

  return null;
};

const OnboardingFlow = () => {
  const { phase, application, apiError, entitlement } = useContext(OnboardingContext);

  /*
   * Loading application state
   */

  if (phase === "checking") {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="flex items-center gap-3 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <p className="text-sm font-mono">Checking your application…</p>
        </div>
      </div>
    );
  }

  /*
   * Error
   */

  if (phase === "error") {
    return (
      <StatusScreen
        icon={<IconAlert />}
        tone="danger"
        eyebrow="Error"
        title="Something went wrong"
        message={apiError || "We couldn't load your application. Please try again."}
        fullPage={false}
      />
    );
  }

  /*
   * Owner is already at their restaurant limit — don't even show the form.
   */

  if (phase === "limit") {
    return (
      <StatusScreen
        icon={<IconAlert />}
        tone="danger"
        eyebrow="Add restaurant"
        title="Restaurant limit reached"
        message={
          entitlement
            ? `You're using ${entitlement.used} of your ${entitlement.quota} restaurant slots. Remove or wait on an existing one before adding another.`
            : "You've reached your restaurant limit."
        }
        fullPage={false}
      >
        <Button asChild className="w-full mt-6" size="lg">
          <Link to="/dashboard">Back to dashboard</Link>
        </Button>
      </StatusScreen>
    );
  }

  /*
   * No application → show form
   */

  if (phase === "form" || !application) {
    return <ApplicationForm />;
  }

  /*
   * Application exists → show status
   */

  return <ApplicationStatus />;
};

/*
 * ============================================================
 * ONBOARDING
 * ============================================================
 */

const Onboarding = () => {
  return (
    <OnboardingProvider>
      <OnboardingFlow />
    </OnboardingProvider>
  );
};

export default Onboarding;
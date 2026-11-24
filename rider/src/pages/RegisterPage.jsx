import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { FormField } from "@/components/FormField";
import { AuthLayout } from "@/components/AuthLayout";
import { authApi } from "@/api/rider";
import { cn } from "@/lib/utils";
import { VEHICLE_LABELS } from "@/lib/format";

// Mirrors the backend's RiderRegisterRequest validation so riders see problems before submitting.
const RULES = {
  name: (v) => (v.trim().length < 2 ? "Enter your full name." : ""),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Enter a valid email."),
  // Stricter than the backend's E.164 check (which accepts a bare "+91"): at least 10 digits.
  phoneNumber: (v) => (/^\+?[1-9]\d{9,14}$/.test(v) ? "" : "Use the format +919876543210."),
  password: (v) =>
    v.length < 8 || v.length > 64
      ? "8 to 64 characters."
      : /^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%^&+=!]).*$/.test(v)
        ? ""
        : "Needs a digit, a lowercase and an uppercase letter, and one of @#$%^&+=!",
  vehicleType: (v) => (v ? "" : "Pick a vehicle."),
  vehicleNumber: (v) => (/^[A-Z0-9-]{5,15}$/.test(v) ? "" : "5 to 15 letters, digits or dashes, e.g. MH12AB1234."),
  vehicleModel: (v) => (!v.trim() ? "Required." : v.length > 50 ? "50 characters at most." : ""),
  vehicleColor: (v) => (v.trim() ? "" : "Required."),
  drivingLicenseNumber: (v) =>
    /^[A-Z0-9/_-]{15,17}$/.test(v) ? "" : "15 to 17 characters as printed, e.g. MH1220190012345.",
  nationalId: (v) => (v.length >= 5 && v.length <= 20 ? "" : "5 to 20 characters."),
  street: (v) => (v.trim() ? "" : "Required."),
  landmark: (v) => (v.trim() ? "" : "Required."),
  city: (v) => (v.trim() ? "" : "Required."),
  state: (v) => (v.trim() ? "" : "Required."),
  pincode: (v) => (/^\d{6}$/.test(v) ? "" : "6 digits."),
};

const STEPS = [
  { title: "About you", fields: ["name", "email", "phoneNumber", "password"] },
  { title: "Your vehicle", fields: ["vehicleType", "vehicleNumber", "vehicleModel", "vehicleColor"] },
  { title: "Documents & address", fields: ["drivingLicenseNumber", "nationalId", "street", "landmark", "city", "state", "pincode"] },
];

const EMPTY = {
  name: "", email: "", phoneNumber: "+91", password: "",
  vehicleType: "BIKE", vehicleNumber: "", vehicleModel: "", vehicleColor: "",
  drivingLicenseNumber: "", nationalId: "",
  street: "", landmark: "", city: "", state: "", pincode: "", referralCode: "",
};

// Normalise as the rider types: plates and licence numbers are uppercase without spaces.
const NORMALISE = {
  phoneNumber: (v) => v.replace(/[^\d+]/g, ""),
  vehicleNumber: (v) => v.toUpperCase().replace(/\s+/g, ""),
  drivingLicenseNumber: (v) => v.toUpperCase().replace(/\s+/g, ""),
  nationalId: (v) => v.replace(/\s+/g, ""),
  pincode: (v) => v.replace(/\D/g, "").slice(0, 6),
};

export function RegisterPage() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(EMPTY);
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [done, setDone] = useState(false);

  const set = (key) => (e) => {
    const raw = e.target.value;
    setForm((f) => ({ ...f, [key]: NORMALISE[key] ? NORMALISE[key](raw) : raw }));
  };
  const errorFor = (key) => (touched[key] && RULES[key] ? RULES[key](form[key]) : "");
  const field = (key, label, props = {}) => ({
    label,
    value: form[key],
    onChange: set(key),
    onBlur: () => setTouched((t) => ({ ...t, [key]: true })),
    error: errorFor(key),
    "aria-invalid": Boolean(errorFor(key)) || undefined,
    className: "h-12",
    ...props,
  });

  const stepValid = (i) => STEPS[i].fields.every((k) => !RULES[k](form[k]));

  const next = async (e) => {
    e.preventDefault();
    setTouched((t) => ({ ...t, ...Object.fromEntries(STEPS[step].fields.map((k) => [k, true])) }));
    if (!stepValid(step)) return;
    if (step < STEPS.length - 1) {
      setStep(step + 1);
      window.scrollTo({ top: 0 });
      return;
    }
    setServerError("");
    setSubmitting(true);
    try {
      await authApi.registerRider({
        name: form.name.trim(),
        email: form.email.trim(),
        phoneNumber: form.phoneNumber,
        password: form.password,
        vehicleType: form.vehicleType,
        vehicleNumber: form.vehicleNumber,
        vehicleModel: form.vehicleModel.trim(),
        vehicleColor: form.vehicleColor.trim(),
        drivingLicenseNumber: form.drivingLicenseNumber,
        nationalId: form.nationalId,
        address: {
          street: form.street.trim(),
          landmark: form.landmark.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          pincode: form.pincode,
        },
        referralCode: form.referralCode.trim() || null,
      });
      setDone(true);
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <AuthLayout title="Application received" subtitle="Two quick steps before your first delivery.">
        <div className="grid gap-5">
          <div className="flex gap-3 rounded-xl border bg-card p-4">
            <MailCheck className="mt-0.5 size-6 shrink-0 text-primary" />
            <div className="text-sm">
              <p className="font-semibold">1. Verify your email</p>
              <p className="text-muted-foreground">
                We sent a link to <b className="text-foreground">{form.email}</b>. Open it to activate your account.
              </p>
            </div>
          </div>
          <div className="rounded-xl border bg-card p-4 text-sm">
            <p className="font-semibold">2. Wait for document review</p>
            <p className="text-muted-foreground">
              Our team checks your licence and ID. You can sign in any time to see where your application stands.
            </p>
          </div>
          <Button asChild size="lg">
            <Link to="/login">Go to sign in</Link>
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Become a delivery partner"
      subtitle={`Step ${step + 1} of ${STEPS.length} · ${STEPS[step].title}`}
      footer={
        <>
          Already registered?{" "}
          <Link to="/login" className="font-semibold text-primary">
            Sign in
          </Link>
        </>
      }
    >
      <div className="mb-6 flex gap-1.5" aria-hidden>
        {STEPS.map((s, i) => (
          <span key={s.title} className={cn("h-1.5 flex-1 rounded-full", i <= step ? "bg-primary" : "bg-muted")} />
        ))}
      </div>

      <form onSubmit={next} className="grid gap-4" noValidate>
        {step === 0 && (
          <>
            <FormField {...field("name", "Full name", { autoComplete: "name" })} />
            <FormField {...field("email", "Email", { type: "email", autoComplete: "email", inputMode: "email" })} />
            <FormField
              {...field("phoneNumber", "Mobile number", { type: "tel", autoComplete: "tel", inputMode: "tel" })}
              hint="With country code, e.g. +919876543210"
            />
            <FormField
              {...field("password", "Password", { type: "password", autoComplete: "new-password" })}
              hint="8+ characters with upper, lower, a digit and a symbol (@#$%^&+=!)"
            />
          </>
        )}

        {step === 1 && (
          <>
            <fieldset className="grid gap-2">
              <Label asChild>
                <legend>Vehicle type</legend>
              </Label>
              <div className="grid grid-cols-4 gap-2">
                {Object.entries(VEHICLE_LABELS).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, vehicleType: value }))}
                    aria-pressed={form.vehicleType === value}
                    className={cn(
                      "h-12 rounded-lg border text-sm font-semibold transition-colors",
                      form.vehicleType === value
                        ? "border-primary bg-accent text-accent-foreground"
                        : "border-input bg-card text-foreground",
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>
            <FormField {...field("vehicleNumber", "Registration number", { autoCapitalize: "characters" })} />
            <FormField {...field("vehicleModel", "Make & model", { placeholder: "Honda Activa 6G" })} />
            <FormField {...field("vehicleColor", "Colour", { placeholder: "Matte black" })} />
          </>
        )}

        {step === 2 && (
          <>
            <FormField {...field("drivingLicenseNumber", "Driving licence number", { autoCapitalize: "characters" })} />
            <FormField
              {...field("nationalId", "Aadhaar / national ID", { inputMode: "numeric" })}
              hint="Used only for the background check."
            />
            <p className="pt-2 text-sm font-bold">Home address</p>
            <FormField {...field("street", "House & street", { autoComplete: "street-address" })} />
            <FormField {...field("landmark", "Landmark")} />
            <div className="grid grid-cols-2 gap-3">
              <FormField {...field("city", "City", { autoComplete: "address-level2" })} />
              <FormField {...field("pincode", "Pincode", { inputMode: "numeric", autoComplete: "postal-code" })} />
            </div>
            <FormField {...field("state", "State", { autoComplete: "address-level1" })} />
            <FormField
              label="Referral code (optional)"
              value={form.referralCode}
              onChange={set("referralCode")}
              className="h-12"
            />
          </>
        )}

        {serverError && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-destructive" role="alert">
            {serverError}
          </p>
        )}

        <div className="flex gap-3 pt-2">
          {step > 0 && (
            <Button type="button" variant="outline" size="lg" onClick={() => setStep(step - 1)} aria-label="Back">
              <ArrowLeft />
            </Button>
          )}
          <Button type="submit" size="lg" className="flex-1" disabled={submitting}>
            {step < STEPS.length - 1 ? "Continue" : submitting ? "Submitting…" : "Submit application"}
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
}

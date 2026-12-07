import { useState } from "react";
import { Banknote, KeyRound, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { HANDOFF_RADIUS_METERS } from "@/config";
import { formatDistance, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Handoff checks the backend enforces: within HANDOFF_RADIUS_METERS of the drop point,
 * the customer's 4-digit OTP on high-value / flagged orders, and cash collected on COD.
 */
export function CompleteDeliveryDialog({ open, onOpenChange, delivery, distanceToDrop, submitting, error, onSubmit }) {
  const [otp, setOtp] = useState("");
  const [cash, setCash] = useState(false);

  const isCod = delivery.paymentMethod === "CASH";
  const needsOtp = Boolean(delivery.otpRequired);
  const far = distanceToDrop != null && distanceToDrop > HANDOFF_RADIUS_METERS;
  const ready = (!needsOtp || otp.length === 4) && (!isCod || cash);

  const submit = (e) => {
    e.preventDefault();
    if (ready) onSubmit({ otp: needsOtp ? otp : null, codCollected: isCod ? cash : null });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Complete delivery</DialogTitle>
          <DialogDescription>Hand the order to {delivery.customerName ?? "the customer"}.</DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="grid grid-cols-1 gap-4">
          <div
            className={cn(
              "flex items-start gap-3 rounded-xl p-3 text-sm",
              far ? "bg-amber-50 text-amber-900" : "bg-muted text-foreground",
            )}
          >
            <MapPin className="mt-0.5 size-4 shrink-0" />
            <p>
              {distanceToDrop == null
                ? "We'll check your location when you confirm."
                : far
                  ? `You're about ${formatDistance(distanceToDrop)} from the address. Get within ${HANDOFF_RADIUS_METERS} m to complete.`
                  : "You're at the delivery address."}
            </p>
          </div>

          {needsOtp && (
            <label className="grid gap-2">
              <span className="flex items-center gap-2 text-sm font-semibold">
                <KeyRound className="size-4 text-primary" /> Delivery OTP from the customer
              </span>
              <input
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 4))}
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="••••"
                aria-label="4-digit delivery OTP"
                className="h-14 w-full min-w-0 rounded-xl border border-input bg-card text-center text-3xl font-extrabold tracking-[0.6em] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25"
              />
              <span className="text-xs text-muted-foreground">The customer sees it on their order page.</span>
            </label>
          )}

          {isCod && (
            <label
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-colors",
                cash ? "border-success bg-green-50" : "border-input bg-card",
              )}
            >
              <input
                type="checkbox"
                checked={cash}
                onChange={(e) => setCash(e.target.checked)}
                className="size-5 accent-[var(--success)]"
              />
              <Banknote className="size-5 text-success" />
              <span className="text-sm">
                I collected <b className="text-base">{formatPrice(delivery.totalAmount)}</b> in cash
              </span>
            </label>
          )}

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-destructive" role="alert">
              {error}
            </p>
          )}

          <Button type="submit" size="lg" disabled={!ready || submitting}>
            {submitting ? "Checking location…" : "Mark as delivered"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

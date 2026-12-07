import { Check, Clock, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { ORDER_STEPS } from "./order-status";

/** Horizontal progress tracker: done steps are filled, the current step pulses, its hint shows below. */
export function OrderTimeline({ status, cancelReason }) {
  if (status === "CANCELLED") {
    return (
      <div role="status" className="flex items-start gap-3 rounded-xl bg-red-50 p-4 text-red-900">
        <XCircle className="mt-0.5 size-5 shrink-0" />
        <div>
          <p className="font-bold">Order cancelled</p>
          {cancelReason && <p className="text-sm">{cancelReason}</p>}
        </div>
      </div>
    );
  }

  if (status === "PENDING_PAYMENT") {
    return (
      <div role="status" className="flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-amber-900">
        <Clock className="mt-0.5 size-5 shrink-0" />
        <div>
          <p className="font-bold">Waiting for payment</p>
          <p className="text-sm">The restaurant is notified as soon as your payment goes through.</p>
        </div>
      </div>
    );
  }

  const currentIndex = ORDER_STEPS.findIndex((s) => s.status === status);
  const delivered = status === "DELIVERED";
  const hint = ORDER_STEPS[currentIndex]?.hint;

  return (
    <div>
      <ol
        className="grid"
        style={{ gridTemplateColumns: `repeat(${ORDER_STEPS.length}, minmax(0, 1fr))` }}
        aria-label="Order progress"
      >
        {ORDER_STEPS.map((step, index) => {
          const done = index < currentIndex || delivered;
          const current = index === currentIndex && !delivered;
          const last = index === ORDER_STEPS.length - 1;
          return (
            <li key={step.status} className="relative flex flex-col items-center px-1 text-center" aria-current={current ? "step" : undefined}>
              {/* the line from this step to the next, between the two circles */}
              {!last && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-3.75 left-[calc(50%+1.25rem)] right-[calc(-50%+1.25rem)] h-0.5 rounded-full",
                    done ? "bg-success" : "bg-border",
                  )}
                />
              )}
              <span
                className={cn(
                  "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold",
                  done && "border-success bg-success text-white",
                  current && "border-primary bg-primary text-primary-foreground",
                  !done && !current && "border-border bg-card text-muted-foreground",
                )}
              >
                {done ? <Check className="size-4" /> : index + 1}
                {current && <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-primary/40" />}
              </span>
              <p
                className={cn(
                  "mt-2 text-xs leading-tight font-bold sm:text-sm",
                  // Five labels don't fit side by side on a phone: keep only the current one there.
                  !current && "hidden sm:block",
                  current && "text-primary",
                  !done && !current && "text-muted-foreground",
                )}
              >
                {step.label}
              </p>
            </li>
          );
        })}
      </ol>
      {hint && (
        <p role="status" className="mt-4 rounded-lg bg-muted px-3 py-2 text-center text-sm text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}
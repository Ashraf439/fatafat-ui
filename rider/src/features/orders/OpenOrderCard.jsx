import { useEffect, useState } from "react";
import { ArrowDown, Banknote, ChefHat, CreditCard, Loader2, MapPin, PackageCheck, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDistance, formatPrice, orderRef, toDate } from "@/lib/format";
import { cn } from "@/lib/utils";

function useMinutesSince(value) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);
  const at = toDate(value);
  return at ? Math.max(0, Math.floor((now - at.getTime()) / 60_000)) : null;
}

const KITCHEN = {
  ACCEPTED: { label: "Accepted", tone: "bg-blue-100 text-blue-800" },
  PREPARING: { label: "Preparing", tone: "bg-violet-100 text-violet-800" },
  OUT_FOR_DELIVERY: { label: "Ready for pickup", tone: "bg-green-100 text-green-800" },
};

/** One claimable order. The rider who taps Accept first gets it. */
export function OpenOrderCard({ order, distanceToPickup, claiming, disabled, onAccept }) {
  const waited = useMinutesSince(order.placedAt);
  const kitchen = KITCHEN[order.orderStatus] ?? { label: order.orderStatus, tone: "bg-muted text-muted-foreground" };
  const cash = order.paymentMethod === "CASH";

  return (
    <article className="rounded-2xl border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold", kitchen.tone)}>
          <ChefHat className="size-3" /> {kitchen.label}
        </span>
        <span className="text-xs font-semibold text-muted-foreground">
          {orderRef(order)}
          {waited != null && <> · waiting {waited} min</>}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-1">
        <div className="flex gap-2.5">
          <Store className="mt-0.5 size-4 shrink-0 text-primary" />
          <div className="min-w-0">
            <p className="truncate font-bold">{order.restaurantName}</p>
            <p className="truncate text-xs text-muted-foreground">
              {order.pickupAddress}
              {distanceToPickup != null && <> · {formatDistance(distanceToPickup)} from you</>}
            </p>
          </div>
        </div>
        <ArrowDown className="ml-0.5 size-3.5 text-muted-foreground" />
        <div className="flex gap-2.5">
          <MapPin className="mt-0.5 size-4 shrink-0 text-success" />
          <p className="min-w-0 truncate text-sm">
            {order.dropArea || "Customer"}
            {order.tripDistanceMeters != null && (
              <span className="text-muted-foreground"> · {formatDistance(order.tripDistanceMeters)} trip</span>
            )}
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3 border-t pt-3 text-sm">
        <span className="inline-flex items-center gap-1 text-muted-foreground">
          <PackageCheck className="size-4" /> {order.itemCount} item{order.itemCount === 1 ? "" : "s"}
        </span>
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold",
            cash ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-800",
          )}
        >
          {cash ? <Banknote className="size-3.5" /> : <CreditCard className="size-3.5" />}
          {cash ? "Collect" : "Paid"} {formatPrice(order.totalAmount)}
        </span>
        <Button className="ml-auto" disabled={disabled || claiming} onClick={() => onAccept(order)}>
          {claiming ? <Loader2 className="animate-spin" /> : null}
          {claiming ? "Taking…" : "Accept"}
        </Button>
      </div>
    </article>
  );
}

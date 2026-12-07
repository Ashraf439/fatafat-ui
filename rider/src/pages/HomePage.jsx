import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ArrowRight, Bike, Loader2, LocateFixed, Power, Radio, Store, UserRound, Wifi, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useShift } from "@/features/shift/ShiftProvider";
import { STAGES } from "@/features/delivery/stages";
import { formatPrice, orderRef } from "@/lib/format";
import { cn } from "@/lib/utils";
import { distanceMeters } from "@/lib/geo";
import { OpenOrderCard } from "@/features/orders/OpenOrderCard";
import { CityPicker } from "@/features/orders/CityPicker";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export function HomePage() {
  const { profile, active, onShift, connected, position, positionError, togglingAvailability, goOnline, goOffline } =
    useShift();
  const firstName = profile?.name?.split(" ")[0] ?? "there";

  return (
    <div>
      <header
        className={cn(
          "pt-safe px-4 pb-16 text-white transition-colors duration-500",
          onShift ? "bg-success" : "bg-stone-800",
        )}
      >
        <div className="flex items-center justify-between pt-5">
          <div>
            <p className="text-sm text-white/75">{greeting()},</p>
            <p className="text-xl font-extrabold">{firstName}</p>
          </div>
          <Link to="/profile" className="grid size-11 place-items-center rounded-full bg-white/15" aria-label="Profile">
            <UserRound className="size-5" />
          </Link>
        </div>

        <div className="mt-8 flex items-center gap-4">
          <span className="relative grid size-14 place-items-center rounded-full bg-white/15">
            {onShift && <span className="absolute inset-0 animate-ping rounded-full bg-white/20" />}
            <Radio className="size-7" />
          </span>
          <div>
            <p className="text-2xl font-extrabold">{onShift ? "You're online" : "You're offline"}</p>
            <p className="text-sm text-white/80">
              {active ? "On a delivery" : onShift ? "Pick an order below" : "Go online to see open orders"}
            </p>
          </div>
        </div>
      </header>

      <div className="-mt-10 grid grid-cols-1 gap-3 px-4">
        <div className="rounded-2xl border bg-card p-4 shadow-sm">
          {onShift ? (
            <Button
              size="lg"
              variant="outline"
              className="h-14 w-full text-base"
              disabled={togglingAvailability || Boolean(active)}
              onClick={goOffline}
            >
              {togglingAvailability ? <Loader2 className="animate-spin" /> : <Power />}
              {active ? "Finish the delivery to go offline" : "Go offline"}
            </Button>
          ) : (
            <Button size="lg" className="h-14 w-full bg-success text-base hover:bg-success/90" disabled={togglingAvailability} onClick={goOnline}>
              {togglingAvailability ? <Loader2 className="animate-spin" /> : <Power />}
              {togglingAvailability ? "Getting your location…" : "Go online"}
            </Button>
          )}

          {onShift && (
            <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
              <Chip ok={connected} icon={connected ? Wifi : WifiOff}>
                {connected ? "Live" : "Reconnecting…"}
              </Chip>
              <Chip ok={Boolean(position)} icon={LocateFixed}>
                {position ? `GPS ±${Math.round(position.accuracy)} m` : positionError ? "GPS off" : "Finding GPS…"}
              </Chip>
            </div>
          )}
          {onShift && positionError && <p className="mt-2 text-xs text-destructive">{positionError}</p>}
        </div>

        {active ? (
          <ActiveCard delivery={active} />
        ) : onShift ? (
          <OpenOrders />
        ) : (
          <div className="rounded-2xl border bg-card p-5">
            <p className="font-bold">Before you go online</p>
            <ul className="mt-2 grid grid-cols-1 gap-1.5 text-sm text-muted-foreground">
              <li>• Allow location access. It's needed to match you with nearby orders.</li>
              <li>• Allow notifications so you hear about new orders.</li>
              <li>• Carry change for cash-on-delivery orders.</li>
            </ul>
          </div>
        )}

        {profile && (
          <div className="flex items-center gap-3 rounded-2xl border bg-card p-4 text-sm">
            <Bike className="size-5 text-muted-foreground" />
            <span className="flex-1">
              {profile.vehicleModel} · <b>{profile.vehicleNumber}</b>
            </span>
            {profile.operatingCity && <span className="text-muted-foreground">{profile.operatingCity}</span>}
          </div>
        )}
      </div>
    </div>
  );
}

function Chip({ ok, icon: Icon, children }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1",
        ok ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800",
      )}
    >
      <Icon className="size-3.5" />
      {children}
    </span>
  );
}

function ActiveCard({ delivery }) {
  const stage = STAGES[delivery.status] ?? STAGES.PENDING;
  return (
    <Link
      to="/delivery"
      className="block rounded-2xl border-2 border-primary bg-card p-4 shadow-md transition active:scale-[0.99]"
    >
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-primary-foreground">
          Current delivery
        </span>
        <span className="text-sm font-semibold text-muted-foreground">{orderRef(delivery)}</span>
      </div>
      <p className="mt-3 text-lg font-extrabold">{stage.headline}</p>
      <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
        <Store className="size-4" />
        <span className="flex-1 truncate">{delivery.restaurantName}</span>
        <ArrowRight className="size-4" />
        <UserRound className="size-4" />
        <span className="flex-1 truncate">{delivery.customerName ?? "Customer"}</span>
      </div>
      <div className="mt-3 flex items-center justify-between border-t pt-3 text-sm">
        <span>
          {delivery.paymentMethod === "CASH" ? "Collect" : "Paid"} <b>{formatPrice(delivery.totalAmount)}</b>
        </span>
        <span className="inline-flex items-center gap-1 font-bold text-primary">
          Open <ArrowRight className="size-4" />
        </span>
      </div>
    </Link>
  );
}

/** Open orders in the rider's city, oldest first. First rider to tap Accept gets the order. */
function OpenOrders() {
  const { openOrders, openOrdersCity, openOrdersQuery, position, claimOrder, claimingOrderId } = useShift();
  const navigate = useNavigate();

  if (openOrdersQuery.isPending) {
    return <div className="rounded-2xl border bg-card p-6 text-center text-sm text-muted-foreground">Loading open orders…</div>;
  }

  if (!openOrdersCity) {
    return (
      <div className="rounded-2xl border bg-card p-5">
        <p className="font-bold">Set your city</p>
        <p className="mt-1 text-sm text-muted-foreground">You'll see open orders from restaurants in this city.</p>
        <CityPicker value={null} className="mt-3 w-full" />
      </div>
    );
  }

  const accept = async (order) => {
    try {
      await claimOrder(order.orderPublicId);
      toast.success("Order is yours. Head to the restaurant.");
      navigate("/delivery");
    } catch {
      // ShiftProvider already showed why (taken by someone else, or a rule).
    }
  };

  return (
    <section className="grid grid-cols-1 gap-3">
      <div className="flex items-end justify-between px-1">
        <div>
          <h2 className="text-lg font-extrabold">Open orders</h2>
          <p className="text-xs text-muted-foreground">
            {openOrdersCity} · oldest first · first to accept gets it
          </p>
        </div>
        <Link to="/profile" className="text-xs font-semibold text-primary">
          Change city
        </Link>
      </div>

      {openOrders.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed bg-card/60 px-6 py-10 text-center">
          <span className="relative grid size-16 place-items-center">
            <span className="absolute inset-0 animate-ping rounded-full bg-success/20 [animation-duration:2s]" />
            <Bike className="size-8 text-success" />
          </span>
          <p className="mt-4 font-bold">No open orders right now</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Keep the app open. New orders in {openOrdersCity} show up here with a chime.
          </p>
        </div>
      ) : (
        openOrders.map((order) => (
          <OpenOrderCard
            key={order.orderPublicId}
            order={order}
            distanceToPickup={
              position && order.pickupLatitude != null
                ? distanceMeters(position.latitude, position.longitude, order.pickupLatitude, order.pickupLongitude)
                : null
            }
            claiming={claimingOrderId === order.orderPublicId}
            disabled={Boolean(claimingOrderId)}
            onAccept={accept}
          />
        ))
      )}
    </section>
  );
}

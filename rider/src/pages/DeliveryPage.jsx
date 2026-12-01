import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Banknote,
  CheckCircle2,
  ChefHat,
  CreditCard,
  KeyRound,
  Navigation,
  PackageCheck,
  Phone,
  RefreshCw,
  Store,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { queryKeys, riderApi } from "@/api/rider";
import { useShift } from "@/features/shift/ShiftProvider";
import { CompleteDeliveryDialog } from "@/features/delivery/CompleteDeliveryDialog";
import { ORDER_STATUS_HINT, STAGES, STEP_LABELS } from "@/features/delivery/stages";
import { decodePolyline, distanceMeters, navigationUrl } from "@/lib/geo";
import { formatDistance, formatDuration, formatPrice, formatTimeOfDay, orderRef } from "@/lib/format";
import { cn } from "@/lib/utils";

const DeliveryMap = lazy(() => import("@/features/delivery/DeliveryMap").then((m) => ({ default: m.DeliveryMap })));

const point = (lat, lng) => (lat != null && lng != null ? [Number(lat), Number(lng)] : null);

export function DeliveryPage() {
  const { active, activeQuery } = useShift();
  const [completed, setCompleted] = useState(null);

  if (completed) return <Completed delivery={completed} onDone={() => setCompleted(null)} />;
  if (activeQuery.isPending) return <div className="p-6 text-sm text-muted-foreground">Loading delivery…</div>;
  if (!active) return <NoDelivery />;
  return <ActiveDelivery key={active.orderPublicId} delivery={active} onCompleted={setCompleted} />;
}

function ActiveDelivery({ delivery, onCompleted }) {
  const queryClient = useQueryClient();
  const { position, freshPosition, warmPosition, positionError } = useShift();
  const stage = STAGES[delivery.status] ?? STAGES.PENDING;

  const pickup = point(delivery.pickupLatitude, delivery.pickupLongitude);
  const drop = point(delivery.dropLatitude, delivery.dropLongitude);
  const target = stage.target === "pickup" ? pickup : drop;

  const distanceToTarget =
    position && target ? distanceMeters(position.latitude, position.longitude, target[0], target[1]) : null;
  const distanceToDrop =
    position && drop ? distanceMeters(position.latitude, position.longitude, drop[0], drop[1]) : null;

  // Route from where the rider was when the leg started; "Recalculate" refreshes it.
  const positionRef = useRef(position);
  useEffect(() => {
    positionRef.current = position;
  });
  const routeQuery = useQuery({
    queryKey: queryKeys.route(delivery.orderPublicId, delivery.status),
    queryFn: () => riderApi.route(delivery.orderPublicId, positionRef.current),
    enabled: Boolean(position),
    staleTime: 5 * 60_000,
    refetchOnWindowFocus: false,
    retry: false,
  });
  const routeLine = decodePolyline(routeQuery.data?.polyline);

  const [completeOpen, setCompleteOpen] = useState(false);
  const [confirmPickup, setConfirmPickup] = useState(false);

  const advance = useMutation({
    mutationFn: async (extra = {}) => {
      const next = stage.action.next;
      // The backend checks the handoff location, so DELIVERED always uses a fresh fix.
      const pos = next === "DELIVERED" ? await freshPosition() : position;
      return riderApi.advance(delivery.orderPublicId, { status: next, position: pos, ...extra });
    },
    onSuccess: (updated) => {
      if (updated?.status === "DELIVERED") {
        setCompleteOpen(false);
        queryClient.setQueryData(queryKeys.active, null);
        queryClient.invalidateQueries({ queryKey: queryKeys.profile });
        queryClient.invalidateQueries({ queryKey: ["rider", "history"] });
        onCompleted(updated);
        return;
      }
      queryClient.setQueryData(queryKeys.active, updated);
      setConfirmPickup(false);
    },
    onError: (err) => {
      if (stage.action.next !== "DELIVERED") toast.error(err.message);
      // A stale state (e.g. order cancelled) — resync with the server.
      queryClient.invalidateQueries({ queryKey: queryKeys.active });
    },
  });

  const onPrimary = () => {
    if (stage.action.next === "DELIVERED") {
      advance.reset();
      // Start the GPS now so a fix is usually ready by the time the OTP / cash step is done.
      warmPosition();
      setCompleteOpen(true);
    } else if (stage.action.confirm && !confirmPickup) {
      setConfirmPickup(true);
    } else {
      advance.mutate();
    }
  };

  // Riders claim while the food is cooking; pickup unlocks once the restaurant dispatches it.
  const awaitingHandover = delivery.status === "PENDING" && delivery.orderStatus !== "OUT_FOR_DELIVERY";

  const isCod = delivery.paymentMethod === "CASH";
  const restaurantHint = ORDER_STATUS_HINT[delivery.orderStatus];

  return (
    <div className="flex flex-col">
      {/* Map */}
      <div className="relative h-[42dvh] min-h-64 bg-muted">
        <Suspense fallback={<div className="grid h-full place-items-center text-sm text-muted-foreground">Loading map…</div>}>
          <DeliveryMap
            pickup={pickup}
            drop={drop}
            rider={position}
            route={routeLine}
            focus={stage.target}
            className="h-full w-full"
          />
        </Suspense>
        <div className="pt-safe pointer-events-none absolute inset-x-0 top-0 flex justify-between p-3">
          <Badge variant="outline" className="pointer-events-auto bg-card/95 px-3 py-1 text-sm shadow">
            {orderRef(delivery)}
          </Badge>
          <button
            type="button"
            onClick={() => routeQuery.refetch()}
            disabled={!position || routeQuery.isFetching}
            className="pointer-events-auto grid size-9 place-items-center rounded-full bg-card/95 shadow"
            aria-label="Recalculate route"
          >
            <RefreshCw className={cn("size-4", routeQuery.isFetching && "animate-spin")} />
          </button>
        </div>
      </div>

      <div className="relative -mt-5 rounded-t-3xl bg-background px-4 pt-5">
        <Stepper step={stage.step} />

        <h1 className="mt-4 text-xl font-extrabold">{stage.headline}</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {distanceToTarget != null && <>{formatDistance(distanceToTarget)} away</>}
          {routeQuery.data && (
            <>
              {" "}
              · {formatDistance(routeQuery.data.distanceMeters)} by road, ~{formatDuration(routeQuery.data.durationSeconds)}
            </>
          )}
          {!position && (positionError ?? "Waiting for GPS…")}
        </p>

        {/* Current destination */}
        <section className="mt-4 rounded-2xl border bg-card p-4">
          {stage.target === "pickup" ? (
            <Place
              icon={Store}
              tone="primary"
              title={delivery.restaurantName}
              address={delivery.pickupAddress}
              extra={
                restaurantHint && (
                  <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-warning">
                    <ChefHat className="size-3.5" /> {restaurantHint}
                  </span>
                )
              }
            />
          ) : (
            <Place icon={UserRound} tone="success" title={delivery.customerName ?? "Customer"} address={delivery.dropAddress} />
          )}
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button asChild variant="secondary" disabled={!target}>
              <a href={target ? navigationUrl(target[0], target[1]) : undefined} target="_blank" rel="noreferrer">
                <Navigation /> Navigate
              </a>
            </Button>
            {delivery.customerPhone ? (
              <Button asChild variant="outline">
                <a href={`tel:${delivery.customerPhone}`}>
                  <Phone /> Call customer
                </a>
              </Button>
            ) : (
              <Button variant="outline" disabled>
                <Phone /> No phone
              </Button>
            )}
          </div>
        </section>

        {/* Payment & handoff */}
        <section className="mt-3 grid grid-cols-2 gap-3">
          <div className={cn("rounded-2xl border p-3", isCod ? "border-amber-300 bg-amber-50" : "bg-card")}>
            <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              {isCod ? <Banknote className="size-3.5" /> : <CreditCard className="size-3.5" />}
              {isCod ? "Collect cash" : "Paid online"}
            </p>
            <p className="mt-1 text-lg font-extrabold">{formatPrice(delivery.totalAmount)}</p>
          </div>
          <div className="rounded-2xl border bg-card p-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <KeyRound className="size-3.5" /> Handoff
            </p>
            <p className="mt-1 text-sm font-bold">{delivery.otpRequired ? "OTP required" : "No OTP needed"}</p>
          </div>
        </section>

        {/* Items */}
        <section className="mt-3 rounded-2xl border bg-card p-4">
          <h2 className="flex items-center gap-2 text-sm font-bold">
            <PackageCheck className="size-4 text-primary" /> Items ({delivery.items?.reduce((n, i) => n + (i.quantity ?? 0), 0) ?? 0})
          </h2>
          <ul className="mt-2 divide-y text-sm">
            {(delivery.items ?? []).map((item, i) => (
              <li key={`${item.name}-${i}`} className="flex gap-3 py-2">
                <span className="w-7 shrink-0 font-bold text-primary">{item.quantity}×</span>
                <span className="flex-1">
                  {item.name}
                  {item.note && <span className="block text-xs text-muted-foreground">“{item.note}”</span>}
                </span>
              </li>
            ))}
          </ul>
          {delivery.specialInstructions && (
            <p className="mt-2 rounded-lg bg-muted px-3 py-2 text-xs">
              <b>Note:</b> {delivery.specialInstructions}
            </p>
          )}
        </section>

        {stage.target === "drop" && (
          <section className="mt-3 rounded-2xl border bg-card p-4">
            <Place icon={Store} tone="primary" title={`From ${delivery.restaurantName}`} address={delivery.pickupAddress} compact />
          </section>
        )}

        <div className="h-24" />
      </div>

      {/* Primary action, pinned above the tab bar */}
      <div className="fixed inset-x-0 bottom-[calc(var(--nav-h)+env(safe-area-inset-bottom))] z-10 mx-auto max-w-md bg-gradient-to-t from-background via-background to-background/0 px-4 pt-6 pb-3">
        <Button
          size="lg"
          className={cn("h-14 w-full text-base shadow-lg", confirmPickup && "bg-foreground hover:bg-foreground/90")}
          disabled={advance.isPending || awaitingHandover}
          onClick={onPrimary}
        >
          {awaitingHandover
            ? "Waiting for the restaurant to hand over"
            : advance.isPending && stage.action.next !== "DELIVERED"
            ? "Updating…"
            : confirmPickup
              ? "Tap again to confirm pickup"
              : stage.action.label}
        </Button>
        {confirmPickup && <p className="mt-1.5 text-center text-xs text-muted-foreground">{stage.action.confirm}</p>}
        {awaitingHandover && (
          <p className="mt-1.5 text-center text-xs text-muted-foreground">
            Head over now. This unlocks when the restaurant marks the order out for delivery.
          </p>
        )}
      </div>

      {stage.action.next === "DELIVERED" && (
        <CompleteDeliveryDialog
          open={completeOpen}
          onOpenChange={setCompleteOpen}
          delivery={delivery}
          distanceToDrop={distanceToDrop}
          submitting={advance.isPending}
          error={advance.error?.message}
          onSubmit={(extra) => advance.mutate(extra)}
        />
      )}
    </div>
  );
}

function Stepper({ step }) {
  return (
    <ol className="flex items-center gap-1.5" aria-label="Delivery progress">
      {STEP_LABELS.map((label, i) => (
        <li key={label} className="flex flex-1 flex-col gap-1">
          <span className={cn("h-1.5 rounded-full", i <= step ? "bg-primary" : "bg-muted")} />
          <span className={cn("text-[10px] font-semibold", i === step ? "text-foreground" : "text-muted-foreground")}>
            {label}
          </span>
        </li>
      ))}
    </ol>
  );
}

function Place({ icon: Icon, tone, title, address, extra, compact }) {
  return (
    <div className="flex gap-3">
      <span
        className={cn(
          "grid shrink-0 place-items-center rounded-full",
          compact ? "size-8" : "size-10",
          tone === "success" ? "bg-green-100 text-success" : "bg-accent text-primary",
        )}
      >
        <Icon className={compact ? "size-4" : "size-5"} />
      </span>
      <div className="min-w-0">
        <p className={cn("font-bold", compact ? "text-sm" : "text-base")}>{title}</p>
        {address && <p className="text-sm text-muted-foreground">{address}</p>}
        {extra}
      </div>
    </div>
  );
}

function NoDelivery() {
  const { onShift } = useShift();
  return (
    <div className="pt-safe flex min-h-[70dvh] flex-col items-center justify-center px-8 text-center">
      <div className="grid size-20 place-items-center rounded-full bg-muted">
        <PackageCheck className="size-9 text-muted-foreground" />
      </div>
      <h1 className="mt-5 text-xl font-extrabold">No active delivery</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        {onShift ? "Stay online. New orders show up here automatically." : "Go online from Home to start receiving orders."}
      </p>
      <Button asChild className="mt-6" variant={onShift ? "outline" : "default"}>
        <Link to="/">Go to Home</Link>
      </Button>
    </div>
  );
}

function Completed({ delivery, onDone }) {
  const isCod = delivery.paymentMethod === "CASH";
  return (
    <div className="pt-safe flex min-h-[80dvh] flex-col items-center justify-center px-8 text-center">
      <div className="grid size-24 place-items-center rounded-full bg-green-100">
        <CheckCircle2 className="size-12 text-success" />
      </div>
      <h1 className="mt-6 text-2xl font-extrabold">Delivered!</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        {orderRef(delivery)} to {delivery.customerName ?? "the customer"}
        {delivery.deliveredAt && <> at {formatTimeOfDay(delivery.deliveredAt)}</>}
      </p>
      {isCod && (
        <p className="mt-4 rounded-xl bg-amber-50 px-4 py-2 text-sm text-amber-900">
          Cash collected: <b>{formatPrice(delivery.totalAmount)}</b>
        </p>
      )}
      <p className="mt-4 text-sm text-muted-foreground">You're back online and ready for the next order.</p>
      <Button asChild size="lg" className="mt-8 w-full" onClick={onDone}>
        <Link to="/">Back to Home</Link>
      </Button>
    </div>
  );
}

import { createContext, use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys, riderApi } from "@/api/rider";
import { LOCATION_PING_MS, OPEN_ORDERS_TOPIC } from "@/config";
import { distanceMeters, geoError, getCurrentPosition, toFix } from "@/lib/geo";
import { useStomp } from "./useStomp";
import { alertNewJob, alertNewOpenOrder, primeAlerts } from "./alerts";
import { useWakeLock } from "./useWakeLock";

const ShiftContext = createContext(null);

/** A tracked position this fresh and this accurate is good enough to mark an order delivered. */
const RECENT_FIX_MS = 20_000;
const GOOD_ACCURACY_M = 100;

/**
 * Everything about the rider's shift, shared by every screen:
 * - profile (verification state, availability, jobs topic)
 * - the active delivery, refreshed on WebSocket job offers and by polling as a fallback
 * - open orders in the rider's city (first rider to claim one gets it), while idle on shift
 * - live GPS while on shift, pushed to the backend over STOMP
 *
 * "On shift" is read from the server, never stored locally: the rider is on shift when the backend
 * has them available, or when they are mid-delivery (the backend marks them unavailable then).
 */
export function ShiftProvider({ children }) {
  const queryClient = useQueryClient();

  const profileQuery = useQuery({ queryKey: queryKeys.profile, queryFn: riderApi.profile });
  const profile = profileQuery.data ?? null;
  const approved = profile?.verificationStatus === "APPROVED";

  const activeQuery = useQuery({
    queryKey: queryKeys.active,
    queryFn: riderApi.active,
    enabled: approved,
    // Fallback for a missed WebSocket message, and how a cancellation is noticed.
    refetchInterval: (q) => (q.state.data ? 20_000 : profile?.isAvailable ? 15_000 : false),
  });
  const active = activeQuery.data ?? null;

  const onShift = approved && (Boolean(profile?.isAvailable) || Boolean(active));
  const idle = onShift && activeQuery.isSuccess && !active;

  const openOrdersQuery = useQuery({
    queryKey: queryKeys.openOrders,
    queryFn: riderApi.openOrders,
    enabled: idle,
    refetchInterval: idle ? 10_000 : false,
  });

  // ---- live position --------------------------------------------------------------
  const [position, setPosition] = useState(null);
  const [positionError, setPositionError] = useState(null);

  useEffect(() => {
    if (!onShift || !("geolocation" in navigator)) return undefined;
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        setPositionError(null);
        const next = toFix(pos);
        setPosition((prev) =>
          prev && next.at - prev.at < 2_000 && distanceMeters(prev.latitude, prev.longitude, next.latitude, next.longitude) < 5
            ? prev
            : next,
        );
      },
      (err) => setPositionError(geoError(err).message),
      { enableHighAccuracy: true, maximumAge: 5_000, timeout: 20_000 },
    );
    return () => navigator.geolocation.clearWatch(id);
  }, [onShift]);

  // ---- realtime: job offers in, location pings out ---------------------------------
  const onMessage = useCallback(
    (destination) => {
      if (destination === OPEN_ORDERS_TOPIC) {
        queryClient.invalidateQueries({ queryKey: queryKeys.openOrders });
        return;
      }
      // Our own jobs topic: something was assigned to us (claim or auto-assign fallback).
      queryClient.invalidateQueries({ queryKey: queryKeys.active });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile });
    },
    [queryClient],
  );

  // Alert on the transition to "has a job", whether the WebSocket or polling noticed it first.
  // The first load is skipped so reopening the app mid-delivery doesn't chime.
  const seenJob = useRef(undefined);
  useEffect(() => {
    if (!activeQuery.isSuccess) return;
    const id = active?.orderPublicId ?? null;
    if (seenJob.current !== undefined && id && id !== seenJob.current) alertNewJob(active);
    seenJob.current = id;
  }, [activeQuery.isSuccess, active]);

  // Chime when a new order shows up in the list (not on the first load, not for orders we've seen).
  const seenOpen = useRef(null);
  useEffect(() => {
    if (!openOrdersQuery.isSuccess) return;
    const orders = openOrdersQuery.data?.orders ?? [];
    const ids = new Set(orders.map((o) => o.orderPublicId));
    if (seenOpen.current) {
      const fresh = orders.find((o) => !seenOpen.current.has(o.orderPublicId));
      if (fresh) alertNewOpenOrder(fresh);
    }
    seenOpen.current = ids;
  }, [openOrdersQuery.isSuccess, openOrdersQuery.data]);

  const { connected, publish } = useStomp({
    enabled: onShift,
    topics: [profile?.jobsTopic, OPEN_ORDERS_TOPIC],
    onMessage,
  });

  // ---- claiming an open order -------------------------------------------------------
  const claim = useMutation({
    mutationFn: (orderId) => riderApi.claim(orderId),
    onSuccess: (delivery) => {
      // We took it ourselves: mark it seen so the "new delivery assigned" chime doesn't fire.
      seenJob.current = delivery.orderPublicId;
      queryClient.setQueryData(queryKeys.active, delivery);
      queryClient.invalidateQueries({ queryKey: queryKeys.profile });
      queryClient.invalidateQueries({ queryKey: queryKeys.openOrders });
    },
    onError: (err) => {
      toast.error(err.status === 409 ? "Another rider took that order first." : err.message);
      queryClient.invalidateQueries({ queryKey: queryKeys.openOrders });
      queryClient.invalidateQueries({ queryKey: queryKeys.active });
    },
  });

  const lastPing = useRef({ at: 0, lat: null, lng: null });
  const activeOrderId = active?.orderPublicId ?? null;
  useEffect(() => {
    if (!onShift || !connected || !position) return;
    const last = lastPing.current;
    const moved = last.lat == null ? Infinity : distanceMeters(last.lat, last.lng, position.latitude, position.longitude);
    if (Date.now() - last.at < LOCATION_PING_MS && moved < 40) return;
    const sent = publish("/app/rider/location", {
      latitude: position.latitude,
      longitude: position.longitude,
      orderPublicId: activeOrderId,
    });
    if (sent) lastPing.current = { at: Date.now(), lat: position.latitude, lng: position.longitude };
  }, [onShift, connected, position, activeOrderId, publish]);

  // Keep a steady heartbeat even when standing still, so the backend's position stays fresh.
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!onShift) return undefined;
    const id = setInterval(() => setTick((t) => t + 1), LOCATION_PING_MS * 2);
    return () => clearInterval(id);
  }, [onShift]);
  useEffect(() => {
    if (tick === 0 || !connected || !position) return;
    if (Date.now() - lastPing.current.at < LOCATION_PING_MS * 2) return;
    if (publish("/app/rider/location", { latitude: position.latitude, longitude: position.longitude, orderPublicId: activeOrderId })) {
      lastPing.current = { at: Date.now(), lat: position.latitude, lng: position.longitude };
    }
  }, [tick, connected, position, activeOrderId, publish]);

  useWakeLock(onShift);

  // ---- going online / offline ------------------------------------------------------
  const availability = useMutation({
    mutationFn: async (online) => {
      if (!online) return riderApi.setAvailability(false);
      const fix = await getCurrentPosition();
      setPosition(fix);
      return riderApi.setAvailability(true, fix);
    },
    onSuccess: (_data, online) => {
      queryClient.setQueryData(queryKeys.profile, (p) => (p ? { ...p, isAvailable: online } : p));
      queryClient.invalidateQueries({ queryKey: queryKeys.profile });
      if (online) {
        queryClient.invalidateQueries({ queryKey: queryKeys.active });
        toast.success("You're online. Open orders in your city will appear here.");
      } else {
        toast("You're offline.");
      }
    },
    onError: (err) => toast.error(err.message),
  });

  const goOnline = useCallback(() => {
    primeAlerts();
    availability.mutate(true);
  }, [availability]);

  const goOffline = useCallback(() => {
    if (active) {
      toast.error("Finish your current delivery before going offline.");
      return;
    }
    availability.mutate(false);
  }, [active, availability]);

  /*
   * Location for actions the backend checks against where you are (marking delivered).
   * Waiting for a brand-new GPS fix at a doorstep can take 5–15 s, so in order:
   *   1. the live position the watch already has, if it's recent and accurate enough;
   *   2. a fix that warmPosition() started earlier (when the confirm dialog opened);
   *   3. only then, a new one-off fix.
   * The backend still enforces the handoff radius, so this only changes how fast we answer.
   */
  const positionRefForChecks = useRef(position);
  useEffect(() => {
    positionRefForChecks.current = position;
  }, [position]);
  const warming = useRef(null);

  const warmPosition = useCallback(() => {
    if (warming.current) return warming.current;
    const p = getCurrentPosition({ maximumAge: 5_000, timeout: 20_000 })
      .then((fix) => {
        setPosition(fix);
        return fix;
      })
      .finally(() => {
        // Let a later dialog open start a new one; a settled fix is still in `position`.
        if (warming.current === p) warming.current = null;
      });
    p.catch(() => {}); // a failed warm-up is retried by freshPosition, not reported here
    warming.current = p;
    return p;
  }, []);

  const freshPosition = useCallback(async () => {
    const usable = (fix) =>
      fix && Date.now() - fix.at < RECENT_FIX_MS && (fix.accuracy == null || fix.accuracy <= GOOD_ACCURACY_M);

    const live = positionRefForChecks.current;
    if (usable(live)) return live;
    if (warming.current) {
      const fix = await warming.current.catch(() => null);
      if (fix) return fix;
    }
    const fix = await getCurrentPosition({ maximumAge: 5_000 });
    setPosition(fix);
    return fix;
  }, []);

  const value = useMemo(
    () => ({
      profile,
      profileQuery,
      approved,
      active,
      activeQuery,
      onShift,
      position,
      positionError,
      connected,
      togglingAvailability: availability.isPending,
      goOnline,
      goOffline,
      freshPosition,
      warmPosition,
      openOrders: openOrdersQuery.data?.orders ?? [],
      openOrdersCity: openOrdersQuery.data ? openOrdersQuery.data.city : profile?.operatingCity ?? null,
      openOrdersQuery,
      claimOrder: claim.mutateAsync,
      claimingOrderId: claim.isPending ? claim.variables : null,
    }),
    [profile, profileQuery, approved, active, activeQuery, onShift, position, positionError, connected, availability.isPending, goOnline, goOffline, freshPosition, warmPosition, openOrdersQuery, claim.mutateAsync, claim.isPending, claim.variables],
  );

  return <ShiftContext value={value}>{children}</ShiftContext>;
}

export function useShift() {
  const ctx = use(ShiftContext);
  if (!ctx) throw new Error("useShift must be used inside <ShiftProvider>");
  return ctx;
}

/** Build-time configuration. */
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080").replace(/\/+$/, "");

/**
 * STOMP endpoint. The backend registers /ws with SockJS, which also serves a plain WebSocket at
 * /ws/websocket, so we connect there directly and skip the SockJS client.
 */
export const WS_URL = (import.meta.env.VITE_WS_URL ?? `${API_BASE_URL.replace(/^http/, "ws")}/ws/websocket`).replace(
  /\/+$/,
  "",
);

/** Must match delivery.max-handoff-distance-meters on the backend. */
export const HANDOFF_RADIUS_METERS = 150;

/** How often (at most) a location ping is sent while on shift. */
export const LOCATION_PING_MS = 8_000;

/** Broadcast "the open-orders list changed" signal (no order data in it). */
export const OPEN_ORDERS_TOPIC = "/topic/riders/open-orders";

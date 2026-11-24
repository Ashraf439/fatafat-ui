const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });
const inrWhole = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

/** ₹1,234 for whole amounts, ₹1,234.50 otherwise. */
export function formatPrice(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "";
  return Number.isInteger(n) ? inrWhole.format(n) : inr.format(n);
}

/** Parses an ISO string or a [y, m, d, h, mi, s] array (Jackson's timestamp mode) into a Date. */
export function toDate(value) {
  if (!value) return null;
  if (Array.isArray(value)) {
    const [y, mo, d, h = 0, mi = 0, s = 0] = value;
    return new Date(y, mo - 1, d, h, mi, s);
  }
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatTimeOfDay(value) {
  const d = toDate(value);
  if (!d) return "";
  return d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
}

/** 850 m, 4.2 km */
export function formatDistance(meters) {
  const m = Number(meters);
  if (!Number.isFinite(m)) return "";
  if (m < 1000) return `${Math.round(m / 10) * 10} m`;
  return `${(m / 1000).toFixed(m < 10_000 ? 1 : 0)} km`;
}

/** 4 min, 1 h 05 min */
export function formatDuration(seconds) {
  const s = Number(seconds);
  if (!Number.isFinite(s)) return "";
  const mins = Math.max(1, Math.round(s / 60));
  if (mins < 60) return `${mins} min`;
  return `${Math.floor(mins / 60)} h ${String(mins % 60).padStart(2, "0")} min`;
}

export function orderRef(delivery) {
  return delivery?.orderCode || (delivery?.orderPublicId ? `#${String(delivery.orderPublicId).slice(0, 8)}` : "");
}

export const VEHICLE_LABELS = { BIKE: "Bike", SCOOTER: "Scooter", CAR: "Car", VAN: "Van" };

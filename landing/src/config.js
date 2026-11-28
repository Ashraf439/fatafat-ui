// Where each part of Fatafat lives. Set these at build time for production, e.g.
//   VITE_CUSTOMER_URL=https://order.fatafat-food.me
const url = (value, fallback) => (value || fallback).replace(/\/+$/, "");

export const API_BASE_URL = url(import.meta.env.VITE_API_BASE_URL, "http://localhost:8080");
export const CUSTOMER_URL = url(import.meta.env.VITE_CUSTOMER_URL, "http://localhost:5174");
export const RESTAURANT_URL = url(import.meta.env.VITE_RESTAURANT_URL, "http://localhost:5173");
export const RIDER_URL = url(import.meta.env.VITE_RIDER_URL, "http://localhost:5176");

export const LINKS = {
  order: CUSTOMER_URL,
  restaurantSignup: `${RESTAURANT_URL}/signup`,
  riderSignup: `${RIDER_URL}/register`,
  customerSignup: `${CUSTOMER_URL}/register`,
};

/** Customer app search results for a dish or restaurant, optionally in one city. */
export function searchUrl({ q, city }) {
  const params = new URLSearchParams();
  if (q?.trim()) params.set("q", q.trim());
  if (city) params.set("city", city);
  const qs = params.toString();
  return `${CUSTOMER_URL}/${qs ? `?${qs}` : ""}`;
}

import { getSelectedRestaurantId } from "../lib/restaurantSelection";

// Set VITE_API_BASE_URL at build time for production; local dev falls back to the API on :8080.
const BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8080").replace(/\/+$/, "");

export async function apiFetch(url, { method = "GET", body } = {}) {
  const isFormData = body instanceof FormData;

  const headers = isFormData
    ? {}
    : { "Content-Type": "application/json" };

  const selectedRestaurantId = getSelectedRestaurantId();
  if (selectedRestaurantId) {
    headers["X-Restaurant-Id"] = selectedRestaurantId;
  }

  const response = await fetch(`${BASE_URL}${url}`, {
    method,
    headers,
    body,
    credentials: "include", 
  });

  if (!response.ok) {
    const text = await response.text();
    let message = text;
    try {
      message = JSON.parse(text).error || JSON.parse(text).message || text;
    } catch {
      // response wasn't JSON — use raw text
    }
    throw new Error(message || `Request failed (${response.status})`);
  }

  if (response.status === 204) {
    return null;
  }

  // Some endpoints answer 200 with an empty body; don't crash on JSON parsing.
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}
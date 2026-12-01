import { apiFetch } from "./client";

export function listMyRestaurants() {
  return apiFetch("/api/restaurant/mine");
}

export function getRestaurantStatus() {
  return apiFetch("/api/restaurant/status");
}

export function toggleRestaurantStatus() {
  return apiFetch("/api/restaurant/status", { method: "PATCH" });
}

export function getMyRestaurantProfile() {
  return apiFetch("/api/restaurant/me/profile");
}

export function updateMyRestaurantProfile(payload) {
  return apiFetch("/api/restaurant/me/profile", { method: "PATCH", body: JSON.stringify(payload) });
}
/** Upload/replace the restaurant's cover photo. Resolves to { imageUrl }. */
export function uploadRestaurantImage(file) {
  const formData = new FormData();
  formData.append("file", file);
  return apiFetch("/api/restaurant/image", { method: "POST", body: formData });
}

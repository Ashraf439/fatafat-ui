import { apiFetch } from "./client";

export function approveRider(riderId) {
  return apiFetch(`/api/admin/riders/${riderId}/approve`, {
    method: "PATCH",
  });
}

/** The backend requires a non-blank `rejectionReason`. */
export function rejectRider(riderId, rejectionReason) {
  return apiFetch(`/api/admin/riders/${riderId}/reject`, {
    method: "PATCH",
    body: { rejectionReason },
  });
}

/** Optionally filtered server-side by RiderVerificationStatus. */
export function getAllRiders(status) {
  return apiFetch("/api/admin/riders", { params: { status } });
}
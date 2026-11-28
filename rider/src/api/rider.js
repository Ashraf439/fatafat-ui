import { http } from "@/lib/http";

export const queryKeys = {
  me: ["me"],
  profile: ["rider", "profile"],
  active: ["rider", "active"],
  openOrders: ["rider", "open-orders"],
  cities: ["rider", "cities"],
  history: (status) => ["rider", "history", status],
  route: (orderId, status) => ["rider", "route", orderId, status],
};

export const authApi = {
  /** Current account, or null when there is no valid session. */
  async me() {
    try {
      return await http.get("/api/auth/me");
    } catch (err) {
      if (err.status === 401) return null;
      throw err;
    }
  },
  login: (email, password) => http.post("/api/auth/login", { email, password }),
  logout: () => http.post("/api/auth/logout"),
  registerRider: (payload) => http.post("/api/auth/register/rider", payload),
  resendVerification: (email) => http.post("/api/auth/resend-verification", { email }),
};

export const riderApi = {
  profile: () => http.get("/api/rider/profile"),
  /** Pass a position to go online; the backend needs it to place the rider on the matching map. */
  setAvailability: (online, position) =>
    http.post("/api/rider/availability", {
      online,
      latitude: position?.latitude ?? null,
      longitude: position?.longitude ?? null,
    }),
  /** The job in hand, or null (backend answers 204 when there is none). */
  active: () => http.get("/api/rider/deliveries/active"),
  /** { city, orders } — claimable orders in the rider's city, oldest first. city is null if unset. */
  openOrders: () => http.get("/api/rider/orders/open"),
  /** First come, first served: 200 with the delivery, or 409 if another rider was first. */
  claim: (orderId) => http.post(`/api/rider/orders/${orderId}/claim`),
  cities: () => http.get("/api/rider/cities"),
  setCity: (city) => http.put("/api/rider/profile/city", { city }),
  route: (orderId, position) =>
    http.get(`/api/rider/deliveries/${orderId}/route`, {
      params: { currentLat: position.latitude, currentLng: position.longitude },
    }),
  /** status: PICKED_UP | ON_THE_WAY | DELIVERED. DELIVERED also needs the position, plus otp / codCollected when asked. */
  advance: (orderId, { status, position, otp, codCollected }) =>
    http.patch(`/api/rider/deliveries/${orderId}/status`, {
      status,
      currentLat: position?.latitude ?? null,
      currentLng: position?.longitude ?? null,
      otp: otp || null,
      codCollected: codCollected ?? null,
    }),
    history: ({ status = "ALL", page = 0, size = 20 } = {}) =>
      http.get("/api/rider/deliveries/history", { params: { status, page, size } 
    }),
};

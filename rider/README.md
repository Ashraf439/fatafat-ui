# Fatafat Rider (PWA)

Installable web app for delivery partners. Runs on **http://localhost:5176**.

## Run

```bash
npm install
cp .env.example .env   # only if the API isn't on localhost:8080
npm run dev
```

The backend must list `http://localhost:5176` in `cors.allowed-origins` (used for both CORS and the WebSocket endpoint).

## What it does

- **Sign up** in three steps (personal, vehicle, documents + address) → email verification → admin review. Until approved, the rider only sees their application status.
- **Go online / offline.** Going online sends the current GPS fix to `POST /api/rider/availability`. While on shift the app keeps the screen awake, watches GPS and sends a location ping over STOMP (`/app/rider/location`) every ~8 s or 40 m.
- **Job assignment.** Subscribes to the rider's `jobsTopic` (from `GET /api/rider/profile`), and also polls `GET /api/rider/deliveries/active` every 15 s as a fallback. A new job rings, vibrates, and shows a system notification if the app is in the background.
- **Delivery flow.** Map (Leaflet + OSM) with pickup, drop, live position and the OSRM route; Navigate (Google Maps) and Call buttons; items and notes; then `PENDING → PICKED_UP → ON_THE_WAY → DELIVERED` via `PATCH /api/rider/deliveries/{orderId}/status`. Completing asks for the customer's OTP (when required) and cash confirmation (COD), and sends a fresh GPS fix for the backend's 150 m handoff check.

## PWA

- `public/manifest.webmanifest`, icons in `public/`.
- The service worker is generated at build time from `src/pwa/sw.template.js` (see the plugin in `vite.config.js`) and registered in **production builds only** (`npm run build && npm run preview`). It precaches every built file, including screens that load on demand like the delivery map, so the app opens offline after the first visit. Its cache name changes with each build, which is what triggers the "new version" prompt. API calls, the WebSocket and map tiles always go to the network.
- When a new build is deployed, riders get a "Reload" toast.
- Install: Chrome/Android shows an Install button in the app; iOS shows "Share → Add to Home Screen" instructions.

Geolocation, the service worker and notifications need a **secure origin**: `localhost` works, but testing on a phone over the LAN (`http://192.168.x.x:5176`) won't get GPS. Use HTTPS (e.g. a tunnel) for on-device testing.

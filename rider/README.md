# Fatafat — Rider app (PWA)

An installable web app for delivery partners: sign up, go online, receive jobs, navigate, and complete deliveries.

React 19 + Vite + Tailwind 4 + shadcn/ui + TanStack Query + STOMP. Runs on **http://localhost:5176**.

## Run

```bash
npm install
cp .env.example .env   # only if the API isn't on localhost:8080
npm run dev
```

Other scripts: `npm run build`, `npm run preview`, `npm run lint`.

The backend must list `http://localhost:5176` in `cors.allowed-origins` (used for both CORS and the WebSocket endpoint). The dev server listens on your LAN too (`host: true`) so a phone can open it — but see [Testing on a phone](#testing-on-a-phone).

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:8080` | Backend base URL |
| `VITE_WS_URL` | API URL + `/ws/websocket` | STOMP WebSocket URL |

## What it does

- **Sign up** in three steps (personal, vehicle, documents + address) → email verification → admin review. Until approved, the rider only sees their application status.
- **Go online / offline.** Going online sends the current GPS fix to `POST /api/rider/availability`. While on shift the app keeps the screen awake, watches GPS and sends a location ping over STOMP (`/app/rider/location`) every ~8 s or 40 m.
- **Job assignment.** Subscribes to the rider's `jobsTopic` (from `GET /api/rider/profile`) and also polls `GET /api/rider/deliveries/active` every 15 s as a fallback. A new job rings, vibrates, and shows a system notification if the app is in the background.
- **Delivery flow.** Map (Leaflet + OSM) with pickup, drop, live position and the OSRM route; Navigate (Google Maps) and Call buttons; items and notes. Status moves `PENDING → PICKED_UP → ON_THE_WAY → DELIVERED` via `PATCH /api/rider/deliveries/{orderId}/status`. Completing asks for the customer's OTP (when required) and cash confirmation (COD), and sends a fresh GPS fix for the backend's 150 m handoff check.
- **History** of past deliveries and a **profile** page.

## PWA

- `public/manifest.webmanifest`, icons in `public/`.
- The service worker is generated at build time from `src/pwa/sw.template.js` (see the plugin in `vite.config.js`) and registered in **production builds only** (`npm run build && npm run preview`). It precaches every built file, including on-demand screens like the delivery map, so the app opens offline after the first visit. API calls, the WebSocket and map tiles always go to the network.
- The cache name changes with each build; when a new build is deployed, riders get a "Reload" toast.
- Install: Chrome/Android shows an Install button in the app; iOS shows "Share → Add to Home Screen" instructions.

## Testing on a phone

Geolocation, the service worker and notifications need a **secure origin**. `localhost` works, but `http://192.168.x.x:5176` over the LAN won't get GPS. Use HTTPS (e.g. a tunnel) for on-device testing.

## Structure

```
src/
  api/          rider endpoints
  features/
    auth/       session provider
    shift/      online/offline, STOMP client, GPS pings, wake lock, job alerts
    orders/     open orders, city picker
    delivery/   map, stages, complete-delivery dialog
  pages/        Login, Register, Verification, Home, Delivery, History, Profile
  pwa/          service worker template, registration, install prompt
  lib/          http client (cookies + silent refresh), geo, formatting
```

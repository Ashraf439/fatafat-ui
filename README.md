# Fatafat — Frontend

Web frontends for **Fatafat**, a multi-role food-delivery platform. This repo holds five independent React apps that all talk to the [Fatafat](https://github.com/Ashraf439/Fatafat) Spring Boot backend.

| App | Folder | Who it's for | Dev port |
| --- | --- | --- | --- |
| Landing | [`landing/`](./landing) | Public front page: dish/restaurant search and sign-up links for customers, restaurants and riders | 5177 |
| Customer | [`customer/`](./customer) | Browse restaurants, cart, checkout (COD or Razorpay), orders, addresses, wishlist | 5174 |
| Restaurant | [`restaurant/`](./restaurant) | Owners and staff: sign-up, onboarding fee, menu, staff and permissions, live orders | 5173 |
| Admin | [`admin/`](./admin) | Approve or reject restaurant applications and rider verifications | 5175 |
| Rider (PWA) | [`rider/`](./rider) | Delivery partners: sign-up, go online, take jobs, navigate and complete deliveries | 5176 |

Each app has its own README with details.

## Tech stack

- React 19, Vite 8, React Compiler, Oxlint
- Tailwind CSS 4; shadcn/ui on Radix primitives (customer, restaurant, rider)
- React Router 7 (all apps except landing)
- TanStack Query for server state (customer, rider)
- Leaflet + OpenStreetMap for maps (customer, restaurant, rider)
- STOMP over WebSocket for live rider jobs and location (rider)

## Prerequisites

- Node.js 20+ and npm
- The backend running on `http://localhost:8080`, with `cors.allowed-origins` covering ports **5173–5177**

## Quick start

Every app is installed and run on its own. Ports are pinned (`strictPort`) because the backend's CORS allow-list expects them.

```bash
cd customer            # or landing / restaurant / admin / rider
npm install
cp .env.example .env   # only if you need to change the defaults (admin has no example; defaults work locally)
npm run dev
```

Scripts in every app: `npm run dev`, `npm run build`, `npm run preview`, `npm run lint`.

## Configuration

All values are optional for local development.

| Variable | Used by | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | all | Backend base URL (default `http://localhost:8080`) |
| `VITE_WS_URL` | rider | STOMP WebSocket URL (default: derived from the API URL + `/ws/websocket`) |
| `VITE_RAZORPAY_KEY_ID` | restaurant | Razorpay **key id** for the onboarding-fee checkout. Test key locally; never the secret |
| `VITE_CUSTOMER_URL`, `VITE_RESTAURANT_URL`, `VITE_RIDER_URL` | landing | Where the landing page's buttons and search lead (default: the local dev ports) |

`VITE_*` values are baked in at build time — set them before `npm run build`. The customer app gets its Razorpay key id from the backend, so it needs no Razorpay variable.

## Authentication

The backend sets httpOnly, `SameSite=Strict` cookies on login; the apps never see or store tokens. Every request is sent with `credentials: "include"`. The customer, admin and rider apps retry a request once after a silent `POST /api/auth/refresh` when they get a 401 (single-flight, so parallel 401s share one refresh).

Because the cookies are `SameSite=Strict`, in production the apps and the API must share one registrable domain (e.g. `order.example.com` and `api.example.com`).

## Deployment

Each app builds to a static single-page app in `dist/`; the host must serve `index.html` for unknown paths.

**Docker** — one [`Dockerfile`](./Dockerfile) builds any app and serves it with nginx ([`nginx.conf`](./nginx.conf): gzip, immutable caching for hashed `/assets`, no-cache for `index.html`, `sw.js` and the manifest, SPA fallback). Run it from this folder:

```bash
docker build --build-arg APP=customer \
  --build-arg VITE_API_BASE_URL=https://api.example.com \
  -t fatafat-customer .
docker run -p 8081:80 fatafat-customer
```

`APP` is one of `landing`, `customer`, `restaurant`, `admin`, `rider`. Pass any other `VITE_*` value as a `--build-arg`. `.env` files are excluded from the image.

**Cloudflare Workers** — each app has a `wrangler.jsonc` that serves `dist/` as an SPA:

```bash
cd customer
npm run build
npx wrangler deploy
```

## Repository layout

```
landing/      public front page (no router, no data library)
customer/     customer ordering app
restaurant/   restaurant owner and staff portal
admin/        admin review portal
rider/        rider PWA (service worker, GPS, WebSocket)
Dockerfile    builds any one app (--build-arg APP=...)
nginx.conf    static SPA server config used by the Docker image
```

## Known issues

- The restaurant app has no silent token refresh, so a session ends when the access token expires.

## Contributing

1. Branch from `main`.
2. Run `npm run lint` and `npm run build` in each app you changed.
3. Open a pull request describing the change.

## License

No license has been chosen yet.

---

Built by [Shaik Ashraf](https://github.com/Ashraf439).

# Fatafat — Customer app

Where customers browse restaurants, build a cart, check out and track orders.

React 19 + Vite + Tailwind 4 + shadcn/ui (JSX) + TanStack Query. Runs on **http://localhost:5174**.

## Run

```bash
npm install
cp .env.example .env   # set VITE_API_BASE_URL if the backend isn't on localhost:8080
npm run dev
```

Other scripts: `npm run build`, `npm run preview`, `npm run lint`.

The port is pinned: the backend's `cors.allowed-origins` must include `http://localhost:5174`.

## Features

- **Browse and search** restaurants by name or dish, filtered by city (`?q=` and `?city=` in the URL, so landing-page searches arrive pre-filled). The last chosen city is remembered.
- **Restaurant page** with menu, veg/non-veg marks and opening hours.
- **Cart** kept in `localStorage`; adding an item from a different restaurant asks before replacing the cart.
- **Checkout** with a saved address (picked on a Leaflet/OpenStreetMap map), cash on delivery or online payment.
- **Orders**: history, live status timeline, and payment retry.
- **Wishlist**, **saved addresses**, **profile**.
- **Accounts**: register, login, forgot/set password.

## How it works

- **Server state** lives in TanStack Query (caching, pagination, polling). **Client state** is only auth (from `/api/auth/me`) and the cart.
- **Auth** uses the backend's httpOnly cookies. [`src/lib/http.js`](./src/lib/http.js) sends credentials with every request and, on a 401, does one single-flight `/api/auth/refresh` and retries.
- **Money is never computed on the client.** Checkout shows the server's `/api/customer/orders/quote`, and the order is re-priced on placement.
- **Online payments (Razorpay).** "Pay online" creates the order as `PENDING_PAYMENT`, then opens Razorpay's checkout on the order page (`/orders/:id?pay=1`). The app only forwards Razorpay's `order_id`, `payment_id` and `signature` to the backend, which verifies them; the restaurant never sees the order until that succeeds. The checkout script is loaded on demand and the public key id comes from the backend, so no Razorpay env var is needed.

## Structure

```
src/
  api/          one module per backend area (auth, restaurants, addresses, orders, profile, wishlist) + query keys
  lib/          http client, formatting, validators, images, Razorpay loader
  hooks/        useForm, useDebouncedValue
  components/   ui/ (shadcn primitives), layout/ (header, footer), small shared pieces
  features/     auth, restaurants, cart, checkout, addresses, orders, profile, wishlist
  pages/        route components, lazy-loaded from router.jsx
```

## Conventions

- Add a page: create `src/pages/XPage.jsx` (default export) and add one line to [`src/router.jsx`](./src/router.jsx).
- Add a shadcn component: `npx shadcn@latest add <name>` (`components.json` is set up for JS).
- `@/` is an alias for `src/`.

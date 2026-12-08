# Fatafat — Restaurant app

The portal for restaurant owners and their staff: sign up, pay the onboarding fee, manage the menu and staff, and handle incoming orders.

React 19 + Vite + Tailwind 4 + shadcn/ui (JSX). Runs on **http://localhost:5173**.

## Run

```bash
npm install
cp .env.example .env   # set a Razorpay test key id to try the onboarding payment
npm run dev
```

Other scripts: `npm run build`, `npm run preview`, `npm run lint`.

The backend's `cors.allowed-origins` must include `http://localhost:5173`.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:8080` | Backend base URL |
| `VITE_RAZORPAY_KEY_ID` | — | Razorpay **key id** (public) for the onboarding fee. Use a test key locally; never put the secret here |

## Features

- **Sign up and log in**, email verification resend, forgot/set password.
- **Onboarding**: submit the restaurant application (address picked on a Leaflet map), then pay the onboarding fee with Razorpay once an admin approves it. The payment is verified by the backend.
- **Orders**: active and history views, refreshed on a timer, with a count of new orders. Accept, advance or cancel orders.
- **Menu**: upload the menu, add item images, remove items.
- **Staff**: add and remove staff and set their permissions.
- **Profile**: restaurant details and image; open/close toggle.
- **Multiple restaurants**: owners with more than one can switch between them. The choice is stored in `localStorage` and sent as the `X-Restaurant-Id` header.

## Access control

Routes are guarded by role and by permission ([`src/routes/index.jsx`](./src/routes/index.jsx)):

| Area | Who can open it |
| --- | --- |
| Onboarding | `RESTAURANT` (owner) |
| Orders, Profile | `RESTAURANT`, `RESTAURANT_MANAGER`, `RESTAURANT_STAFF`, `RESTAURANT_CASHIER` |
| Menu | `MENU_ITEM_ADD` or `MENU_ITEM_REMOVE` permission |
| Staff | `STAFF_ADD`, `STAFF_REMOVE` or `STAFF_MANAGE_PERMISSIONS` permission |

Permissions come from `GET /api/restaurant/me/permissions`.

## Structure

```
src/
  api/          client (fetch with cookies + X-Restaurant-Id), auth, onboarding, menu, orders, restaurant, staff
  context/      AuthContext (session, roles, permissions)
  routes/       ProtectedRoute, RequireRole, RequirePermission, router
  components/   ui/ (shadcn primitives), layout/ (shell, account menu, restaurant switcher), map picker
  pages/        Signup, Login, Onboarding, Home, Dashboard, Orders, Menu, StaffManagement, Profile, ...
  lib/          image helpers, order references, restaurant selection
```

## Known issues

- No silent token refresh: the session ends when the access token expires and the user must log in again.

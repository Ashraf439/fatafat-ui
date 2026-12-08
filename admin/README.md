# Fatafat — Admin app

The internal portal where admins review and approve or reject **restaurant applications** and **rider verifications**.

React 19 + Vite + Tailwind 4. Runs on **http://localhost:5175**.

## Run

```bash
npm install
npm run dev
```

Other scripts: `npm run build`, `npm run preview`, `npm run lint`.

If the backend isn't on `http://localhost:8080`, create a `.env` with:

```bash
VITE_API_BASE_URL=https://api.example.com
```

The backend's `cors.allowed-origins` must include `http://localhost:5175`. Admin accounts are created on the backend; there is no sign-up here.

## Features

- **Restaurants** tab: applications filtered by onboarding status. Approve, or reject with a required reason.
- **Riders** tab: rider applications filtered by verification status. Approve, or reject with a required reason.
- **Profile**: the signed-in admin's details (view only).

## How it works

- Cookie sessions from the backend; every request sends credentials.
- [`src/api/client.js`](./src/api/client.js) retries once after a single-flight `/api/auth/refresh` on a 401, and signs the user out if the refresh fails.
- `/login` is only reachable when signed out; everything else requires a session.

## API used

| Call | Endpoint |
| --- | --- |
| List restaurant applications | `GET /api/admin/restaurant-applications?status=` |
| Approve / reject restaurant | `PATCH /api/admin/restaurant-applications/{id}/approve` · `/reject` |
| List riders | `GET /api/admin/riders?status=` |
| Approve / reject rider | `PATCH /api/admin/riders/{id}/approve` · `/reject` |
| Admin profile | `GET /api/admin/me/profile` |

## Structure

```
src/
  api/          client, auth, dashboard (restaurants), rider, profile
  context/      AuthContext
  routes/       router, ProtectedRoute / PublicOnlyRoute
  pages/        Login, Dashboard, RiderPanel, Profile
  components/   AuthLayout, shared UI
```

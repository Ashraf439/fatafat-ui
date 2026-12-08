# Fatafat — Landing page

The public front page at the main domain. It sends visitors to the right app: customers to order, restaurants to sign up, riders to register. Plain React with no router or data library, so the bundle stays tiny.

Runs on **http://localhost:5177**.

## Run

```bash
npm install
cp .env.example .env   # only if the defaults below don't fit
npm run dev
```

Other scripts: `npm run build`, `npm run preview`, `npm run lint`.

## What it does

- **Search** for a dish or restaurant, optionally in a city, and land on the customer app's results (`<customer>/?q=…&city=…`).
- **City picker** filled from `GET /api/customer/restaurants/cities`. If the API is unreachable the picker simply hides itself; the page still works.
- **Sign-up links**: customer `/register`, restaurant `/signup`, rider `/register`.
- Developer credit and contact links in the footer.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:8080` | Backend, for the city list |
| `VITE_CUSTOMER_URL` | `http://localhost:5174` | Customer app (search and "order" buttons) |
| `VITE_RESTAURANT_URL` | `http://localhost:5173` | Restaurant app (sign-up) |
| `VITE_RIDER_URL` | `http://localhost:5176` | Rider app (sign-up) |

Values are baked in at build time. All links are built in [`src/config.js`](./src/config.js).

## Structure

```
src/
  App.jsx        the whole page: hero, search, sections, footer
  config.js      app URLs, link builders, developer details
  Art.jsx, Thali.jsx, Logo.jsx, FoodClicks.jsx   illustrations and small interactive pieces
```

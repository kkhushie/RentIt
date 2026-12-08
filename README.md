# RentIt — MERN Rental Marketplace

**Live URL:** https://rentit-web-vroi.onrender.com  
**API:** https://rentit-api-mg5f.onrender.com/api (health check: [/api/health](https://rentit-api-mg5f.onrender.com/api/health))

RentIt connects **Renters** who need a product for a short time with **Owners** who rent it out.
It is built with MongoDB, Express, React (Vite) and Node.js.

| Document | What it covers |
|---|---|
| [UBIQUITOUS_LANGUAGE.md](UBIQUITOUS_LANGUAGE.md) | Domain terms, where each is named in code, flagged ambiguities |
| [DESIGN.md](DESIGN.md) | 5 rules, 3 design decisions, the payment boundary, AI use |
| [TESTING.md](TESTING.md) | Which rule is tested where, and the gaps |

## Only for DAU students, only on the DA-IICT campus

RentIt is only for DAU (DA-IICT) students. Sign-in accepts `@dau.ac.in` Google accounts only (below), and every listing is picked up on campus: the city is always "DA-IICT, Gandhinagar" and the owner picks a spot (hostel, LT, library, …) from a fixed list. The server rejects any other location. To change the spots, edit `CAMPUS_SPOTS` in both `server/src/models/Product.js` and `client/src/config/campus.js`.

## Sign-in: Google only, campus accounts only

There's no email/password form. Signing in means **Sign in with Google**, and the server rejects
any account whose email isn't on the `dau.ac.in` domain (configurable via `ALLOWED_EMAIL_DOMAIN`,
see `server/.env.example`) — a first-time sign-in creates the account automatically. You'll need
your own Google OAuth client ID to run this locally:

1. Go to the [Google Cloud Console](https://console.cloud.google.com/apis/credentials) → create (or pick) a project → **Create Credentials → OAuth client ID** → Application type **Web application**.
2. Under **Authorized JavaScript origins**, add `http://localhost:5173` (and your frontend URL once deployed).
3. Copy the generated Client ID (looks like `xxxxx.apps.googleusercontent.com`) — no client *secret* is needed for this flow.

## Run it locally (5 commands)

Needs Node.js 18.18+ and a MongoDB connection string (local MongoDB or a free [Atlas](https://www.mongodb.com/atlas) cluster).

```bash
git clone <your-repo-url> rentit && cd rentit
npm run install:all
cp server/.env.example server/.env && cp client/.env.example client/.env   # then fill in MONGO_URI / GOOGLE_CLIENT_ID / VITE_GOOGLE_CLIENT_ID (Windows: copy, twice)
npm run seed                            # demo listings (not real logins — see note below)
npm run dev                             # API :5000 + React :5173
```

Open http://localhost:5173 and **Sign in with Google** using your own `@dau.ac.in` account — that's
the only way in, including the first time (there's no separate sign-up step). `npm run seed` only
creates a couple of *listing owners* so Browse/Home have content to show; those seeded accounts
have no real Google login, so you can't sign in as them.

Other commands: `npm test` (22 tests), `node scripts/check-citations.mjs` (checks that every `file:line` in the docs still exists).

## Deploy

The backend and frontend are hosted as **two separate Render services**, both defined in `render.yaml`:

| Service | Type | Folder | URL (example) |
|---|---|---|---|
| `rentit-api` | Web service (Node) | `server/` | `https://rentit-api.onrender.com` |
| `rentit-web` | Static site | `client/` | `https://rentit-web.onrender.com` |

1. Create a free MongoDB Atlas cluster. Under Network Access, allow `0.0.0.0/0`, then copy the connection string.
2. On [Render](https://render.com), choose **New → Blueprint** and select this repo. It creates both services.
3. When asked for values, fill in:
   - `rentit-api` → `MONGO_URI` = the Atlas string; `CLIENT_URL` = the frontend URL (no trailing slash).
   - `rentit-web` → `VITE_API_URL` = the backend URL + `/api`.
   `JWT_SECRET` is generated for you. If Render gives a service a different URL than the example, update the other service's variable to match and redeploy it. A change to `VITE_API_URL` only takes effect after the frontend is rebuilt.
4. On the Google OAuth client (step 2 above), add the **frontend** URL under Authorized JavaScript origins.
5. Optional: open the `rentit-api` shell and run `npm run seed` for demo listings.
6. Put the frontend URL at the top of this README.

Check the backend at `<backend URL>/api/health`; it should return `{"success":true,"status":"ok"}`.

Prefer Vercel or Netlify for the frontend? Set the project's root directory to `client`, build command `npm run build`, output `dist`, and the same two `VITE_` variables. `client/vercel.json` already handles page-refresh routing on Vercel.

**Image uploads:** set `CLOUDINARY_URL` on `rentit-api` (Cloudinary dashboard → API Keys, format `cloudinary://<api_key>:<api_secret>@<cloud_name>`). Uploaded images then go to Cloudinary and survive restarts. Without it they are saved on the server's disk, which is fine locally but wiped on every Render restart or redeploy.

Note for the free plan: the backend sleeps after 15 minutes idle, so the first request afterwards takes about a minute.

## Submit

```bash
git add -A && git commit -m "Final submission"
git tag project-final && git push origin main --tags
```

## Features

| Area | What's included |
|---|---|
| Users | Sign in with your campus Google account (JWT session issued after server-side verification), edit your profile and photo, public profile pages. Every user can be a renter and an owner. |
| Product listings | Create, edit, make inactive or delete listings with up to 6 images (JPG/PNG/WEBP, 5 MB each), category, condition, price per day, security deposit, city and area, min/max rental days and an optional availability window. Listing status can be active, inactive or unavailable. |
| Search & discovery | Keyword search, category, city, price range, and an "available between" date filter. Sort by newest, price or rating, with pagination. |
| Availability check | Live check when you pick dates. It covers past dates, min/max days, the owner's availability window and **overlapping bookings**, and returns a price quote calculated on the server. |
| Rental workflow | `pending → approved → confirmed → active → completed`, plus `rejected`, `cancelled` and a computed **overdue** state. Status changes are atomic, so a double click can never apply an action twice. When the owner approves a request, other pending requests for overlapping dates are declined automatically. |
| Payments | Demo checkout (UPI, card, net banking, wallet) with transaction records. A cancelled confirmed booking gets a full refund. On return, the deposit is refunded minus any damage deduction. |
| Return tracking | The owner records the return: condition, damage report, deposit deduction and late days. |
| Trust | Ratings (1–5) and reviews. Only the renter of a completed rental can review, once per booking. The product's average rating updates automatically. |
| Notifications | In-app notifications for every status change, with an unread badge in the navbar. |
| Security | Helmet, CORS, rate-limited auth routes, server-side Google ID token verification (campus domain only), Zod validation on every input, regex-escaped search, role and ownership checks on every action. Contact details are shared only after a booking is confirmed. There is no password to leak — sign-in is Google-only. |

## Project structure

```
rentit/
├── server/src/
│   ├── domain/bookingRules.js   pure booking rules (no Express/Mongoose)
│   ├── models/                  User, Product, Booking, Payment, Review, Notification
│   ├── controllers/             auth, products, bookings, reviews, payments, notifications
│   ├── utils/                   pricing, dates, availability, payments (gateway boundary), notify
│   ├── validators/schemas.js    Zod input validation
│   ├── middleware/              JWT auth, validation, uploads, errors
│   ├── routes/index.js          every REST route
│   └── app.js, server.js, seed.js
├── server/tests/                rules.test.js (unit) + api.test.js (end-to-end)
├── client/src/                  React pages, components, API client
├── scripts/check-citations.mjs
└── render.yaml                  deploy config
```

## API reference

All routes start with `/api`. 🔒 = needs `Authorization: Bearer <token>`.

| Method | Route | Description |
|---|---|---|
| POST | `/auth/google` | Sign in with a Google ID token → `{ token, user }` (creates the account on first sign-in) |
| GET 🔒 | `/auth/me` | Current user |
| PUT 🔒 | `/auth/me` | Update profile (multipart, optional `avatar`) |
| GET | `/users/:id` | Public profile + active listings |
| GET | `/products` | Search: `q, category, city, minPrice, maxPrice, startDate, endDate, sort, page, limit` |
| GET 🔒 | `/products/mine` | My listings |
| GET | `/products/:id` | Listing + reviews |
| GET | `/products/:id/availability?startDate&endDate` | Availability check + price quote |
| GET | `/products/:id/booked-dates` | Reserved date ranges |
| POST 🔒 | `/products` | Create listing (multipart, `images[]`) |
| PUT 🔒 | `/products/:id` | Edit listing (multipart, `keepImages` JSON array + new `images[]`) |
| PATCH 🔒 | `/products/:id/status` | `{ status: active \| inactive \| unavailable }` |
| DELETE 🔒 | `/products/:id` | Delete listing (blocked while rentals are ongoing) |
| POST 🔒 | `/bookings` | Rental request `{ productId, startDate, endDate, message }` |
| GET 🔒 | `/bookings?as=renter\|owner&status=` | My rentals (as renter) / rentals of my products (as owner) |
| GET 🔒 | `/bookings/:id` | Booking + payments |
| PATCH 🔒 | `/bookings/:id/approve` · `/reject` | Owner decision `{ note }` |
| PATCH 🔒 | `/bookings/:id/cancel` | Renter or owner `{ reason }` (refunds paid bookings) |
| POST 🔒 | `/bookings/:id/pay` | Renter pays `{ method }` → confirmed |
| PATCH 🔒 | `/bookings/:id/handover` | Owner → active |
| PATCH 🔒 | `/bookings/:id/return` | Owner `{ condition, damageNotes, depositDeduction }` → completed |
| GET 🔒 | `/payments` | My payments and refunds |
| POST 🔒 | `/reviews` | `{ bookingId, rating, comment }` |
| GET | `/reviews/product/:id` | Product reviews |
| GET 🔒 | `/notifications` · `/notifications/unread-count` | Notifications |
| PATCH 🔒 | `/notifications/:id/read` · `/notifications/read-all` | Mark as read |

Errors always look like `{ success: false, message, details? }` with the right HTTP status (400, 401, 403, 404, 409).


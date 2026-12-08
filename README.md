# SwiftParcel — Courier Booking & Tracking System

**ITUE301: Advanced Web Development Frameworks — Open-Book Practical Examination (Set A)**  
Full-stack courier booking, live fare estimation, shipment tracking, caching, and event-driven notification platform.

---

## Tech Stack

- **Frontend (`client/`)**: React 19 (Vite), React Router DOM, Context API (`AuthContext`)
- **Backend (`backend/`)**: Node.js, Express.js, Mongoose (MongoDB), `bcrypt`, `jsonwebtoken`, `node-cache`, Node.js `events`, `dotenv`, `cors`
- **Database**: MongoDB (`swiftparcel` — `customers`, `hubs`, `parcels` collections)

---

## Project Structure

```text
itue301-exam-24dce031-B/
├── backend/
│   ├── config/
│   │   ├── cache.js                 # node-cache instance (key: hubs:all, TTL: 60s)
│   │   └── db.js                    # MongoDB connection via MONGO_URI
│   ├── events/
│   │   └── parcelEvents.js          # Shared ParcelEvents (EventEmitter) instance
│   ├── listeners/
│   │   └── notificationListener.js  # Async SMS simulation on parcel-booked (~2s)
│   ├── middleware/
│   │   ├── authGuard.js             # Bearer JWT verification (401)
│   │   ├── authorize.js             # Role-based access check (403)
│   │   ├── errorHandler.js          # 404 + Mongoose ValidationError/11000/CastError mapper
│   │   ├── requestLogger.js         # [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]
│   │   └── validateParcel.js        # Pre-DB parcel body validation (400)
│   ├── models/
│   │   ├── Customer.js              # Customer schema (hashed password select:false, role)
│   │   ├── Hub.js                   # Hub schema (6-digit pincode, isOperational)
│   │   └── Parcel.js                # Parcel schema + { customerId: 1, createdAt: -1 } index
│   ├── routes/
│   │   ├── authRoutes.js            # POST /register, POST /login
│   │   ├── hubRoutes.js             # GET /hubs (cached), PATCH /hubs/:id (agent + invalidate)
│   │   └── parcelRoutes.js          # POST /, GET /my, PATCH /:id/cancel, PATCH /:id/status
│   ├── seed/
│   │   └── seedHubs.js              # Idempotent hub seeder (4 hubs, 1 non-operational)
│   ├── .env.example
│   ├── package.json
│   └── server.js                    # Entry point & middleware pipeline
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── NavBar.jsx           # React Router <Link> navigation + Logout
│   │   │   ├── ParcelCard.jsx       # Presentational card, status colour map, EXPRESS & Cancel
│   │   │   └── ProtectedRoute.jsx   # Token & role guard (/ and /my-parcels redirects)
│   │   ├── context/
│   │   │   ├── AuthContext.jsx      # { customer, token, role, login, logout }
│   │   │   └── useAuth.js
│   │   ├── pages/
│   │   │   ├── AgentPanel.jsx       # Lazy-loaded Delivery Agent Panel
│   │   │   ├── BookParcelPage.jsx   # Controlled inputs + derived fare estimate
│   │   │   ├── LoginPage.jsx        # Sign In & Register with Role selector
│   │   │   └── MyParcelsPage.jsx    # GET /parcels/my, local status filter, PATCH cancel
│   │   ├── App.jsx                  # Router + React.lazy/Suspense for /agent
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── 24DCE031_SetA_Report.pdf
└── README.md
```

---

## MongoDB Setup & Running the Project

### 1. Start MongoDB
Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017` (or provide your MongoDB Atlas URI in `backend/.env`).

### 2. Backend Setup (`backend/`)
1. Copy `backend/.env.example` to `backend/.env` and configure:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=replace_with_a_strong_secret
   CLIENT_ORIGIN=http://localhost:5173
   ```
2. Install dependencies, seed hubs, and start the server:
   ```bash
   cd backend
   npm install
   npm run seed
   npm start
   ```
   *(Or run `node server.js` inside `backend/`.)*

### 3. Frontend Setup (`client/`)
1. Copy `client/.env.example` to `client/.env` (`VITE_API_URL=http://localhost:5000`).
2. Install dependencies and start Vite:
   ```bash
   cd client
   npm install
   npm run dev
   ```

### 4. Roles & Authentication Notes
- Public registration (`POST /api/v1/auth/register`) **always assigns `role: "customer"`**, ignoring any client-supplied role.
- To sign in as a **Delivery Agent** on `/`, select **Admin / Agent** and use an account whose MongoDB `role` is `"agent"` (e.g., seeded `agent@swiftparcel.com` / `agent123`, or promote an existing user document in `swiftparcel.customers` to `"role": "agent"`).

---

## Frontend Routes & Business Rules

| Route | Component | Access |
| --- | --- | --- |
| `/` | `LoginPage` | Public |
| `/book` | `BookParcelPage` | Protected (authenticated) |
| `/my-parcels` | `MyParcelsPage` | Protected (authenticated) |
| `/agent` | `AgentPanel` (`React.lazy` + `Suspense`) | Protected (`role === 'agent'`, redirects others to `/my-parcels`) |

- **Fare Formula** (computed during render in `BookParcelPage` and enforced server-side in `POST /api/v1/parcels`):  
  `charge = Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1))`
- **Status Flow**: `booked → in-transit → out-for-delivery → delivered` (sequential forward-only for agents; owners may cancel only when `booked`).

---

## REST API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public | Register customer (`bcrypt` hash, role always `customer`) |
| `POST` | `/api/v1/auth/login` | Public | Verify password, issue 1h JWT (`{ id, role }`) |
| `GET` | `/api/v1/hubs` | Public | List hubs (`node-cache` 60s TTL, `X-Cache: MISS/HIT`) |
| `PATCH` | `/api/v1/hubs/:id` | Agent | Toggle `isOperational` and invalidate `hubs:all` cache |
| `POST` | `/api/v1/parcels` | Customer | Validate & book parcel, compute charge, emit `parcel-booked` |
| `GET` | `/api/v1/parcels/my` | Customer | List logged-in customer's parcels (newest first, hub populated) |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Parcel owner | Cancel own `booked` parcel (`403` non-owner, `400` non-booked) |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent | Advance parcel to next sequential status |

### Richardson Maturity Model (Task 3)
**Level Achieved: Level 2 (Resources + HTTP Verbs & Status Codes)**

The API models distinct domain resources (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) rather than a single RPC endpoint (Level 1). It uses proper HTTP methods (`GET`, `POST`, `PATCH`) and semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), while omitting HATEOAS hypermedia links required for Level 3.

---

## Frontend Bundle-Size Measurement (Task 2)

Measured using `npm run build` (`vite build`) in `client/`:

| Build Stage | Main JS Bundle | Gzip Size | AgentPanel Chunk |
| --- | --- | --- | --- |
| Before lazy loading (eager `AgentPanel` import) | `271.75 kB` (`index-DJHz1Olm.js`) | `85.81 kB` | None (bundled in main JS) |
| After lazy loading (`React.lazy` + `Suspense`) | `273.09 kB` (`index-Jr5g5TNm.js`) | `86.42 kB` | `0.69 kB` (`AgentPanel-BK70xBx7.js`, gzip `0.37 kB`) |

### Capturing the Network Tab Screenshot (Slow 3G)
1. Build and preview: `cd client && npm run build && npm run preview` (`http://localhost:4173/`).
2. Open DevTools (`F12`) → **Network** tab, enable **Disable cache**, set throttling to **Slow 3G**, and filter by **JS**.
3. Sign in with `agent` role (or browse `/book` and `/my-parcels` first to confirm the `AgentPanel` chunk is not downloaded yet).
4. Open `/agent` and capture the Network tab showing the separate `AgentPanel` chunk loading on demand alongside `Loading agent tools…`.

---

## Hub Caching Response-Time Evidence (Task 5)

Measured on `GET /api/v1/hubs` against local Express + MongoDB (`127.0.0.1`) with `node-cache` (`hubs:all`, TTL `60s`) over warmed HTTP keep-alive requests (alongside server-side `requestLogger` timings):

| Request # | Cache MISS (`X-Cache: MISS`) | Server Log (MISS) | Cache HIT (`X-Cache: HIT`) | Server Log (HIT) |
| --- | --- | --- | --- | --- |
| 1 | `15.05 ms` | `7 ms` | `2.77 ms` | `0 ms` |
| 2 | `24.14 ms` | `4 ms` | `4.51 ms` | `1 ms` |
| 3 | `9.58 ms` | `5 ms` | `11.80 ms` | `1 ms` |
| **Average** | **`16.26 ms`** | **`5.33 ms`** | **`6.36 ms`** | **`0.67 ms`** |

Cache HIT responses avoid the MongoDB query and serve pre-serialized hub data directly from memory, reducing average HTTP response time from `16.26 ms` to `6.36 ms` (and server handler time from `5.33 ms` to `0.67 ms`).

---

## Scaling Analysis (Task 5)

Running 3 Express instances behind a load balancer breaks `node-cache` and in-process `EventEmitter` because each instance holds isolated local memory. A `PATCH /api/v1/hubs/:id` invalidation only clears `hubs:all` on the instance that handled the request, leaving stale hub data on the other two instances, while `parcel-booked` events stay trapped inside the emitting process and cannot be balanced or retried across instances. To keep backend instances stateless, replace `node-cache` with a shared **Redis** cache so every instance reads and invalidates the same keys, and replace the in-process `EventEmitter` with a distributed message broker such as **RabbitMQ** (or Redis Streams/Kafka) so notification workers consume booking events reliably across instances.

# SwiftParcel — Courier Booking & Tracking System

ITUE301: Advanced Web Development Frameworks — Set A Practical Examination.

## Running the Project

### Backend (`backend/`)
1. Copy `backend/.env.example` to `backend/.env` and set `PORT`, `MONGO_URI`, and `JWT_SECRET`.
2. Install dependencies and start the server:
   ```bash
   cd backend
   npm install
   npm start
   ```
   (Or run `node server.js` inside `backend/`.)

### Frontend (`client/`)
```bash
cd client
npm install
npm run dev
```

## Richardson Maturity Model (Task 3)

**Level Achieved: Level 2 (Resources + HTTP Verbs & Status Codes)**

The API models distinct domain resources (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) rather than a single RPC endpoint (Level 1). It leverages proper HTTP methods (`GET`, `POST`, `PATCH`) and semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), while omitting HATEOAS hypermedia links required for Level 3.

## Frontend Bundle-Size Measurement (Task 2)

Measured using `npm run build` (`vite build`) in `client/`:

| Build Stage | Main JS Bundle | Gzip Size | AgentPanel Chunk |
| --- | --- | --- | --- |
| Before lazy loading (eager `AgentPanel` import) | `271.75 kB` (`index-DJHz1Olm.js`) | `85.81 kB` | None (bundled in main JS) |
| After lazy loading (`React.lazy` + `Suspense`) | `273.09 kB` (`index-Jr5g5TNm.js`) | `86.42 kB` | `0.69 kB` (`AgentPanel-BK70xBx7.js`, gzip `0.37 kB`) |

## Capturing the Network Tab Screenshot (Slow 3G)

1. Build and serve the production frontend:
   ```bash
   cd client
   npm run build
   npm run preview
   ```
2. Open the preview URL (`http://localhost:4173/`) in Chrome/Edge DevTools (`F12`) and switch to the **Network** tab.
3. Check **Disable cache** and set throttling to **Slow 3G**.
4. Filter network requests by **JS**, clear the log, and sign in with the `agent` role (or navigate to `/book` and `/my-parcels` first to confirm `AgentPanel-*.js` is **not** downloaded yet).
5. Navigate to `/agent` and capture the Network tab screenshot showing `AgentPanel-BK70xBx7.js` requested and downloaded only when `/agent` is opened (alongside the `Loading agent tools…` Suspense fallback).
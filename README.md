# Crowd Intelligence — Neural Flow

A real-time **Crowd Management System** dashboard: live occupancy, today's footfall, average dwell time, occupancy and demographic time series, paginated visitor entry/exit records, and Socket.IO alerts. It is built as a premium dark analytics product with a 3D crowd-flow visual language.

Every number on screen comes from the Kloudspot staging backend (REST + Socket.IO). There is **no mock data** anywhere in the app.

> **Live demo:** https://niksam11.github.io/crowd-intelligence-dashboard/ · **Staging API:** `https://hiring-dev.internal.kloudspot.com` ([Swagger](https://hiring-dev.internal.kloudspot.com/api-docs/))

---

## Screenshots

| Login | Overview |
| --- | --- |
| ![Login](docs/screenshots/login.jpg) | ![Overview dashboard](docs/screenshots/dashboard.jpg) |
| **Occupancy overview** | **Demographics** |
| ![Occupancy chart](docs/screenshots/occupancy.jpg) | ![Demographics](docs/screenshots/demographics.jpg) |
| **Crowd entries (server pagination)** | **Live monitoring (3D zone pulse)** |
| ![Crowd entries](docs/screenshots/entries.jpg) | ![Live monitoring](docs/screenshots/live-monitoring.jpg) |
| **Notification centre** | **Mobile** |
| ![Notifications](docs/screenshots/notifications.jpg) | ![Mobile](docs/screenshots/mobile.jpg) |

---

## Features

| Area | What it does |
| --- | --- |
| **Authentication** | `POST /api/auth/login` → JWT. Protected routes, redirect back to the requested page after login, "keep me signed in" (localStorage vs sessionStorage), automatic logout exactly when the JWT `exp` passes, logout on any `401/403` from the API, cross-tab logout sync. |
| **Overview** | Live occupancy (Socket.IO), today's footfall and average dwell time, each compared with **the same elapsed window yesterday** (real API calls, nothing estimated). 7-day sparklines, hourly occupancy chart (Today / 7 days / 30 days) with peak, average and low, live zone occupancy, live alert feed. |
| **Demographics** | Interactive donut (male/female share of average presence) with a hover-driven centre label, plus a male vs female timeline. |
| **Crowd Entries** | `POST /api/analytics/entry-exit` with **server-side pagination** (`pageNumber`, `pageSize` 10/25/50/100), date range, avatars, gender and status badges, dwell formatting, and a mobile card layout. The `toUtc` snapshot is frozen while paging so pages stay consistent as new visitors arrive; **Refresh** takes a new snapshot. |
| **Live Monitoring** | Three.js "zone pulse": one glowing column per zone whose height and particle swarm follow the live zone headcount, with a ring flash on each update. Also a live occupancy stream chart and the live gender split. |
| **Notifications** | Bell with unread count, slide-over panel, severity filter, "this site / all sites" scope, mark all read, clear. Toasts for the selected site, with a configurable severity threshold and rate limit. |
| **Settings** | Toast level, notification scope, motion preference (system / reduce / full), active site, compact sidebar, connection details and reconnect, account and session expiry. |
| **Multi-site** | Sites come from `GET /api/sites`. Every API range is computed on the **site's own local calendar** (timezone-aware, DST-safe), and every time is displayed in the site's timezone. |

---

## Tech stack

- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4** (design tokens in `src/index.css`)
- **Framer Motion**: page transitions, staggered reveals, layout animations, number tweening
- **Three.js** / **React Three Fiber**: login crowd-flow scene and live zone pulse (both lazy-loaded)
- **Recharts**: area, line and donut charts with custom glass tooltips
- **socket.io-client**: real-time alerts and occupancy
- **Axios** with interceptors, and **Zod** for runtime validation of every API response
- **React Router**, **React Hook Form** + Zod (login form), **lucide-react** icons
- Fonts: Plus Jakarta Sans and JetBrains Mono (self-hosted via Fontsource)

---

## Getting started

Requires **Node.js 20+** (developed on Node 24).

```bash
git clone https://github.com/niksam11/crowd-intelligence-dashboard.git
cd crowd-intelligence-dashboard
npm install
cp .env.example .env      # Windows PowerShell: Copy-Item .env.example .env
npm run dev               # http://localhost:5173
```

Sign in with a staging test account provided by Kloudspot. Credentials are never stored in the code.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check (`tsc -b`) and build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Lint with oxlint |

### Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `https://hiring-dev.internal.kloudspot.com` | REST API base URL |
| `VITE_SOCKET_URL` | same as the API URL | Socket.IO server |

These are **public** build-time values (they end up in the client bundle). No secrets are needed or used. If they are unset, the app falls back to the staging URLs.

---

## Project structure

```
src/
├── api/                 # All network code. UI components never call axios directly.
│   ├── axiosInstance.ts # base URL, timeout, auth header, 401/403 → session end, concurrency limit
│   ├── errors.ts        # ApiError + normalisation (network / timeout / auth / server / invalid_response …)
│   ├── schemas.ts       # Zod schemas for every response
│   ├── authApi.ts  analyticsApi.ts  entriesApi.ts  sitesApi.ts
├── context/             # AuthContext, SiteContext, SocketContext, NotificationContext, PreferencesContext
├── hooks/               # useAuth, useSocket/useSocketEvent, useLiveOccupancy, useApiQuery, useDashboardMetrics, …
├── lib/                 # jwt decode, token storage, live occupancy store, request limiter, cn()
├── utils/               # dateUtils (timezone-aware ranges & formatting), formatters
├── routes/              # ProtectedRoute / PublicOnlyRoute
├── components/
│   ├── layout/          # AppLayout, Sidebar, Topbar, ConnectionIndicator, SiteSwitcher, ProfileMenu
│   ├── dashboard/       # HeroSection, KpiGrid/MetricCard, OccupancyOverview, DemographicsSection, LiveZonesCard, RecentAlertsCard
│   ├── charts/          # Sparkline (pure SVG), ChartTooltip
│   ├── tables/          # EntriesTable (+ mobile cards), Pagination
│   ├── notifications/   # NotificationBell, NotificationPanel, ToastViewport, AlertItem
│   ├── three/           # CrowdFlowScene, ZonePulseScene
│   └── ui/              # Card, Button, Badge, Skeleton, States, SegmentedControl, AnimatedNumber, Avatar, Logo
├── pages/               # Login, Dashboard, CrowdEntries, LiveMonitoring, Settings, NotFound (all lazy-loaded)
└── types/               # auth, analytics, entries, site, socket
```

---

## API integration

The contract was taken from Swagger and **checked against the live staging API**. Where Swagger was silent (occupancy and demographics response bodies, socket payloads), the types follow what the server actually returns.

| Endpoint | Request body | Used for |
| --- | --- | --- |
| `POST /api/auth/login` | `{ email, password }` → `{ token }` | Sign in. `401 { errorMessage }` on bad credentials. |
| `GET /api/sites` | – | Site switcher, zone names, security levels, timezones |
| `POST /api/analytics/footfall` | `{ siteId, fromUtc, toUtc }` → `{ footfall }` | Today's footfall, same-window-yesterday comparison, 7-day trend |
| `POST /api/analytics/dwell` | same → `{ avgDwellMinutes, dwellRecords }` | Average dwell time, comparison, trend |
| `POST /api/analytics/occupancy` | same → `{ timezone, buckets: [{ utc, local, avg }] }` | Occupancy chart, live-card baseline |
| `POST /api/analytics/demographics` | same → `{ timezone, buckets: [{ utc, local, male, female }] }` | Donut and timeline |
| `POST /api/analytics/entry-exit` | `{ siteId, fromUtc, toUtc, pageNumber, pageSize }` → `{ totalRecords, totalPages, records[] }` | Crowd Entries table |

- **Times** are UTC epoch milliseconds, as the backend requires. "Today" means local midnight *in the site's timezone* until now.
- **Auth:** `Authorization: Bearer <JWT>` is added by an Axios request interceptor. The backend answers `401` for a missing token and `403 "Invalid or expired token"` for a bad one. Both end the session and return the user to the login screen with a message.
- **Validation:** responses are parsed with Zod. A malformed payload becomes a friendly `invalid_response` error state instead of a broken chart.
- **Resilience:** requests are cancelled with `AbortController` when their inputs change or the component unmounts. Analytics calls run **at most 4 at a time**, because the dashboard needs about 20 calls and the browser otherwise queues them past the timeout. Transient failures (timeouts, 5xx, network) are retried once automatically. Every section has its own loading skeleton, empty state, and error state with a retry button.
- **Comparisons:** the backend does not return comparison values, so the dashboard makes a second real call for the *same elapsed period yesterday* and shows the percentage change. Live occupancy is compared with the previous hourly average from the occupancy API. When a comparison can't be computed honestly (for example a zero baseline), no delta is shown.
- `entry-exit` records include a `gender` field that is not in Swagger. It is typed as optional and shown only when present.

## Socket.IO integration

- **URL:** the staging server listens on the **same host as the API** (`wss://hiring-dev.internal.kloudspot.com`). The `localhost:4000` in the reference snippet is only an example.
- **Auth:** the handshake must carry the JWT: `io(url, { transports: ['websocket'], auth: { token } })`. Without it the server rejects the connection with `Authentication error`.
- **Events:**
  - `alert` — `{ ts, eventId, direction: 'entry' | 'exit' | 'zone-entry' | 'zone-exit', personName, severity, zoneName, zoneId, siteName, siteId }`
  - `live_occupancy` — `{ ts, siteId, siteOccupancy, zoneId, zoneOccupancy, genderCount: { male, female } }`
  - The server broadcasts **all sites**, so the client keeps per-site state and filters to the selected site.
- **Lifecycle:** one socket per authenticated session (`SocketProvider`), connected on login and disconnected on logout or session expiry. Exactly **one** listener is attached per event and fanned out to React subscribers, so components and StrictMode double-mounts can never stack duplicate listeners. Every subscription cleans up on unmount.
- **Status** shown in the top bar: `CONNECTING` → `CONNECTED` / `RECONNECTING` (with attempt count) / `DISCONNECTED`, driven by the real `connect`, `disconnect`, `connect_error` and `reconnect_attempt` events. Click it for details and a manual **Reconnect**. The socket also reconnects when the browser comes back online.
- **Live occupancy** lives in a small external store read through `useSyncExternalStore` (`useLiveOccupancy(siteId)`). Only components watching the updated site re-render. The live card number tweens smoothly and glows on each update.
- No REST polling is used as a substitute for the socket.

## Authentication flow

1. The user submits the login form (validated with Zod: required fields, email format).
2. `POST /api/auth/login` returns `{ token }`. The JWT payload (`name`, `email`, `role`, `exp`) is decoded client-side for display and expiry only; verification is the server's job.
3. The token is stored in `localStorage` ("keep me signed in") or `sessionStorage`. It is never logged.
4. The app redirects to the originally requested page, or `/dashboard`.
5. The session ends on **Sign out**, when `exp` is reached (a timer fires at the exact moment), on any `401/403` API response, or when another tab signs out.

## Performance and accessibility

- Every page and both 3D scenes are lazy-loaded. Three.js, charts, motion and the socket client are split into separate chunks, so the login page doesn't download Recharts and the dashboard doesn't download Three.js.
- 3D scenes use one particle buffer updated in place, additive sprites (no post-processing) and a capped DPR. R3F pauses rendering in background tabs.
- `prefers-reduced-motion` is respected everywhere (`MotionConfig reducedMotion="user"`, a CSS fallback, and static 3D frames). Settings can force reduce or full motion.
- Semantic landmarks, a skip link, labelled form controls, `aria-live` regions for alerts, `role="alert"` errors, keyboard-reachable menus (Escape closes them), and visible focus rings.

## Deployment

The app is a static SPA, deployed to **GitHub Pages** by `.github/workflows/deploy-pages.yml` on every push to `main` (it builds with `BASE_PATH=/<repo>/` and copies `index.html` to `404.html` for client-side routes). Vercel and Netlify configs are included too:

- **Vercel:** import the repo, framework preset **Vite**, build `npm run build`, output `dist`. `vercel.json` rewrites every route to `index.html`.
- **Netlify:** `netlify.toml` (build + SPA redirect) and `public/_redirects` are included. Connect the repo, or drag `dist/` into Netlify Drop.
- Optionally set `VITE_API_BASE_URL` / `VITE_SOCKET_URL` in the host's environment settings. Without them the staging defaults are used.

The staging API sends `Access-Control-Allow-Origin: *`, so any origin works.

## Known limitations

- **No "current occupancy" REST endpoint.** Until the first `live_occupancy` event for the selected site arrives (usually within seconds), the live card shows the latest *hourly average* from the occupancy API and labels it as such.
- **Live history is session-only.** The occupancy stream on Live Monitoring is built from socket events received since the page loaded.
- **Demographics** are hourly *average presence* by gender. The donut shows the mean share across the selected period, not unique visitors.
- **Footfall** counts entry events (per Swagger), not unique visitors.
- The JWT lasts ~1 hour and the API has no refresh-token endpoint, so the user is asked to sign in again on expiry.
- The analytics endpoints scan time-series files server-side, so 30-day ranges can take a few seconds. A loading state is shown while they run.
- The Figma prototype linked in the brief wasn't accessible, so the visual design is original and follows the brief's direction.

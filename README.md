# AETHER//SWAP — Indian Subcontinent Circular Fashion & Barter Marketplace

A full-stack, zero-currency peer-to-peer (P2P) clothing exchange marketplace engineered for the Indian Subcontinent with deterministic INR (`₹`) garment valuation, ACID-protected swap state transitions, and real-time Socket.IO negotiation rooms.

![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?logo=mongodb&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-Realtime-010101?logo=socket.io&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)

![AETHER//SWAP Landing Interface](docs/screenshots/home_hero.png)

---

## Project Overview

Traditional peer-to-peer garment resale apps depend heavily on monetary payment gateways, seller commissions, subjective haggling, and USD-centric reference pricing that creates affordability distortion in South Asian thrift markets. **AETHER//SWAP** replaces monetary transactions with direct garment-for-garment bartering scoped exclusively to seven countries in the **Indian Subcontinent** (*India, Pakistan, Bangladesh, Sri Lanka, Nepal, Bhutan, and Maldives*).

Developed during a Full-Stack Web Development Internship with **Unified Mentor Private Limited** (`[Internship Duration: Add Dates]`), the platform pairs a Vite + React 19 SPA with a modular Express 5 + MongoDB API. Key technical pillars include:

- **Deterministic INR (`₹`) Valuation Matrix:** Computes consistent Swap Value Points in Indian Rupees (`BASE_VALUES × BRAND_MULTIPLIERS × CONDITION_MULTIPLIERS`, rounded cleanly to `₹10`) across both frontend preview calculators and backend persistence.
- **Transactional Swap State Machine:** Protects concurrent garment bartering against double-booking via a 6-state Finite State Machine (`PENDING`, `NEGOTIATING`, `ACCEPTED`, `COMPLETED`, `REJECTED`, `CANCELLED`), Mongoose `optimisticConcurrency: true`, and MongoDB replica-set ACID sessions.
- **Regional Geolocation & Boundary Enforcement:** Resolves user city/state nodes via multi-provider IP telemetry and validates South Asian country boundaries (`HTTP 422` rejection outside the Indian Subcontinent).
- **Authenticated Bilateral Chat & RBAC Governance:** Provides swap-scoped Socket.IO chat rooms (`swap_<id>`) with `sanitize-html` input filtering alongside a role-protected administrative console.

---

## Application Screenshots

All screenshots below were captured locally against the running React frontend and isolated MongoDB server using anonymized demonstration seed accounts (*Ishaan Vaghela*, *Ananya Sharma*, *Zoya Khan*, *Kabir Mehta*, and synthetic `@example.com` addresses).

### Landing Page, Catalog & Parity Simulator

| Landing Hero & Impact Telemetry | Swap Grid Catalog (`INR ₹` & Filters) |
| :---: | :---: |
| ![Home Hero](docs/screenshots/home_hero.png) | ![Swap Grid Listings](docs/screenshots/listings_grid.png) |
| *Landing interface highlighting Subcontinent hub detection, live wardrobe INR badge, and circular impact estimates.* | *Searchable swap catalog filtering across garment categories, conditions, South Asian countries, cities, and INR valuations.* |

| Garment Details & Fair Swap Proposal | Deterministic INR Swap Value Calculator |
| :---: | :---: |
| ![Listing Details](docs/screenshots/listing_details.png) | ![Swap Calculator](docs/screenshots/swap_calculator.png) |
| *Garment inspection view with custodian details, assigned INR swap value, and interactive barter proposal modal.* | *Side-by-side valuation comparator calculating percentage variance and fairness tier across global and Indian brands.* |

### Authentication & Swapper Workspace

| Login Portal | Registration & Geo Auto-Detection |
| :---: | :---: |
| ![Login Portal](docs/screenshots/login.png) | ![Registration Form](docs/screenshots/register.png) |
| *JWT authentication terminal with credential error handling and route redirect restoration.* | *Auto-detects visitor city/state via IP lookup and restricts registration to the seven Indian Subcontinent countries.* |

| User Control Grid Dashboard | Garment Creation & Live Valuation |
| :---: | :---: |
| ![User Dashboard](docs/screenshots/dashboard.png) | ![Create Listing](docs/screenshots/create_listing.png) |
| *Personal wardrobe overview tracking listed pieces, incoming proposals, transmitted offers, and swap history.* | *Multi-image upload form with live INR Swap Value calculation and manual override support.* |

### Real-Time Negotiations & Admin RBAC Console

| Negotiation Channels Inbox | Swap Chat Room (Socket.IO) |
| :---: | :---: |
| ![Conversations Inbox](docs/screenshots/conversations.png) | ![Chat Room](docs/screenshots/chat_room.png) |
| *Ordered conversation list displaying last message previews, unread counters, and active proposal status badges.* | *Encrypted-style P2P negotiation thread with container-scoped scrolling, typing indicator events, and direct link to all chats.* |

| Admin Telemetry Overview | Admin Swaps Monitor |
| :---: | :---: |
| ![Admin Dashboard](docs/screenshots/admin_dashboard.png) | ![Admin Swaps Monitor](docs/screenshots/admin_swaps.png) |
| *Role-restricted dashboard summarizing active users, catalog inventory, conversion rate, and category distribution.* | *Audit table inspecting swap lifecycle states across requester/receiver pairs and exchanged garments.* |

### Responsive Mobile Views (`390×844`)

| Mobile Home & Floating Dock | Mobile Swap Grid Catalog |
| :---: | :---: |
| ![Mobile Home](docs/screenshots/mobile_home.png) | ![Mobile Listings](docs/screenshots/mobile_listings.png) |
| *Responsive single-column mobile hero with bottom floating quick-navigation dock.* | *Touch-friendly catalog cards, category pills, and sticky search bar adapted for small viewports.* |

---

## Key Features & Implementation Status

### 1. Authentication and Access Management
- **Credential Authentication:** Registration (`POST /api/auth/register`) and login (`POST /api/auth/login`) hash passkeys using `bcryptjs` (salt rounds: `12`) and issue `7d` JWTs via both HTTP-only cookies (`token`) and response JSON for `Authorization: Bearer` clients.
- **Regional Geo-Sync on Auth:** Login and registration trigger client-side IP geolocation and validate submitted country values against the seven supported Indian Subcontinent countries.
- **Role-Based Route Protection:** Backend `protect` and `adminOnly` middleware work alongside React `ProtectedRoute` and `AdminRoute` wrappers to gate swapper workspaces and `/admin/*` views.

### 2. Garment Management & Discovery
- **Listing CRUD & Media Pipeline:** Supports creating, updating, and soft-deleting (`REMOVED`) listings with up to `5` images (`JPEG`, `PNG`, `WebP`, max `5 MB` each) uploaded via `multer` memory buffers to Cloudinary (`800×800`, `quality: 'auto'`) with automatic local `/uploads` fallback and SVG fallback icons.
- **Multi-Vector Catalog Filtering:** Supports MongoDB `$text` search (`title`, `brand`, `description`), category, size, condition, country, city, brand regex filters, INR min/max value range, sorting (`newest`, `oldest`, `price_low`, `price_high`), owner filtering (`?owner=`), and pagination.

### 3. Deterministic Valuation, Matchmaking & Barter Lifecycle
- **Calibrated INR (`₹`) Valuation Engine:** Synchronizes category benchmarks (`₹250` to `₹950`), brand tier multipliers (`0.8×` Generic, `1.0×` Mid-range, `1.3×` Premium, `1.8×` Luxury), and condition multipliers (`0.5×`–`1.0×`) across frontend ([calculator.js](client/src/utils/calculator.js)) and backend ([valueCalculator.js](server/services/valueCalculator.js)), recognizing Indian Subcontinent labels (*Fabindia*, *Anita Dongre*, *Sabyasachi*, *Khaadi*, *Aarong*) alongside global brands.
- **100-Point Swap Matchmaker:** [swapMatchingService.js](server/services/swapMatchingService.js) scores candidate trades using geographic proximity (`30` city / `15` state / `10` country / `5` other), INR value similarity (`0–50`), and category group compatibility (`0–20`).
- **6-State Swap FSM & Concurrency Guards:** Enforces legal transitions across `PENDING`, `NEGOTIATING`, `ACCEPTED`, `COMPLETED`, `REJECTED`, and `CANCELLED`; locks accepted listings to `PENDING_SWAP` inside MongoDB transactions when a replica set is present; and cancels conflicting active offers atomically.

### 4. Real-Time Chat, Notifications & Analytics
- **Socket.IO Bilateral Rooms:** Authenticates handshakes via JWT cookie/auth payload, joins `swap_<id>` rooms, emits live `typing` and `new_message` events, and strips HTML tags (`sanitize-html`) prior to persisting `Message` records.
- **Event Notification Feed:** Persists unread/read alerts (`NotificationBell`) for swap proposals, acceptances, rejections, cancellations, completions, and incoming chat messages.
- **Admin Governance Console:** Tracks active users, listing distributions, 7-day ingest counts, swap conversion ratios, user suspend/activate actions, listing moderation, swap audits, and dispute queue review.

### Feature Audit Summary

| Feature Area | Status | Notes Verified Against Codebase |
| :--- | :---: | :--- |
| JWT Cookie + Bearer Auth, Rate Limiting & RBAC | **Fully Implemented** | `authController.js`, `authMiddleware.js`, `authRoutes.js` |
| Indian Subcontinent Country Validation & Geo Telemetry | **Fully Implemented** | `subcontinentConfig.js`, `locationService.js` (`ipwho.is` -> `freeipapi.com` -> `ipapi.co`) |
| Garment CRUD, Cloudinary + `/uploads` Fallback, Multi-Filters | **Fully Implemented** | `listingController.js`, `uploadMiddleware.js`, `Listings.jsx` |
| Deterministic INR (`₹`) Calculator & Parity Fairness Engine | **Fully Implemented** | `valueCalculator.js`, `calculator.js`, `SwapCalculator.jsx` |
| Swap FSM, ACID Transactions & Competing Offer Cancellation | **Fully Implemented** | `swapController.js`, `Swap.js` (`optimisticConcurrency: true`) |
| Socket.IO Chat, Conversations Inbox & Event Notifications | **Fully Implemented** | `server.js`, `messageController.js`, `Chat.jsx`, `Conversations.jsx` |
| Admin Overview Dashboard, Users, Listings & Swaps Monitor | **Fully Implemented** | `adminController.js`, `client/src/pages/admin/*` |
| Hyper-Local Radar (`5-25 km`) Toggle vs. Subcontinent Courier | **Partially Implemented** | UI toggle updates local button state in `Home.jsx` & `Listings.jsx`; backend lacks GeoJSON `2dsphere` radius filtering (`country`/`city` dropdowns perform server filtering) |
| Dispute / Report Workflow | **Partially Implemented** | `Report` schema and admin triage (`GET/PATCH /api/admin/reports`) exist; user-facing `POST /api/reports` route and UI modal are not yet implemented |
| Structured Courier / Exchange Metadata (`Swap` Model Fields) | **Partially Implemented** | `exchangeMethod`, `exchangeLocation`, and `shippingDetails` exist on `Swap.js` schema, but coordination occurs in free-form chat without dedicated tracking forms/endpoints |
| Express-Validator & Jest Config Files | **Partially Implemented** | Listed in `package.json` / `jest.config.js`, while runtime tests execute via Node's native `node --test` runner and controllers perform inline validation |
| Redux Store / Email Reset / Cash Payment Gateways | **Not Implemented** | State uses React Context API (`AuthContext.jsx`); monetary payments are intentionally omitted by design |

---

## Technology Stack

| Technology | Purpose | Implementation Details |
| :--- | :--- | :--- |
| **React 19 + React Router 7** | SPA UI & routing | Functional components, React Context API (`AuthContext.jsx`) for session/location state, and `ProtectedRoute`/`AdminRoute` guards (no Redux). |
| **Vite 8 + Tailwind CSS 3** | Build tooling & design system | Vite dev proxy (`/api` & `/uploads`), dark editorial palette, utility styling, `lucide-react` icons, and `framer-motion` (installed dependency). |
| **Axios + Socket.IO Client 4** | HTTP client & WebSockets | Global Axios `withCredentials: true` + `Authorization: Bearer` header injection and auto-reconnecting swap chat rooms. |
| **Node.js + Express 5** | REST API & middleware pipeline | Modular MVC structure (`routes/` -> `controllers/` -> `services/` -> `models/`), centralized `errorHandler`, `morgan`, and cookie parsing. |
| **MongoDB + Mongoose 9** | Primary NoSQL database & ODM | Six collections with compound & text indexes, schema enums, `optimisticConcurrency: true`, and `startSession()` transactions. |
| **Multer 2 + Cloudinary SDK** | Image upload & CDN optimization | `5 MB` memory buffer validation (`image/jpeg`, `png`, `webp`) streaming to Cloudinary with local `/uploads` disk fallback. |
| **Security Libraries** | Auth, hardening & hygiene | `bcryptjs`, `jsonwebtoken`, `helmet`, `cors`, `express-rate-limit`, `sanitize-html`, and `dotenv`. |
| **Node Test Runner + Supertest** | Automated API & logic testing | Ephemeral `mongodb-memory-server` isolation testing across 9 functional suites (`npm test`). |

---

## Architecture and Project Structure

### High-Level 3-Tier Cloud Architecture

```mermaid
flowchart TB
    subgraph Client ["Presentation Tier (React 19 + Vite · Vercel)"]
        UI["Pages: Home, Listings, Calculator, Dashboard, Chat, Admin"]
        CTX["AuthContext + Axios Interceptors + IP Geo Service"]
    end

    subgraph API ["Application Tier (Node.js + Express 5 · Render)"]
        MW["Helmet + Dynamic CORS + Auth Rate Limiter + JWT Guard"]
        MOD["Controllers: Auth, User, Listing, Swap FSM, Message, Admin"]
        SVC["Services: INR Value Calculator, Matchmaker, Notifications"]
        WS["Socket.IO Server (JWT Handshake + swap_<id> Rooms)"]
    end

    subgraph Data ["Persistence, Media & Telemetry"]
        DB[("MongoDB Atlas (6 Collections + ACID Sessions)")]
        CDN["Cloudinary CDN (+ Local /uploads Fallback)"]
        GEO["IP Geo Providers (ipwho.is / freeipapi / ipapi.co)"]
    end

    UI <--> CTX
    CTX -- "REST HTTPS + JWT Cookie/Bearer" --> MW
    UI -- "WSS Realtime Events" --> WS
    CTX -. "HTTPS Location Lookup" .-> GEO
    MW --> MOD --> SVC --> DB
    MOD -- "Multipart Stream" --> CDN
    WS --> MOD
```

![AETHER//SWAP 3-Tier Cloud Architecture](docs/diagrams/architecture.png)

### Authentication & Geo-Scoping Flow

```mermaid
sequenceDiagram
    participant C as React Client (AuthContext)
    participant G as IP Geo Providers
    participant A as Express API (/api/auth)
    participant M as MongoDB User Collection

    C->>G: Detect city, state, country (24h cache, South Asia pin)
    C->>A: POST /register or /login (credentials + location)
    A->>A: Enforce Subcontinent allowlist (else HTTP 422) & rate limit
    A->>M: Hash/verify password with bcryptjs (cost 12)
    M-->>A: User record + $sum active Listing INR wardrobeValue
    A-->>C: Set httpOnly cookie ('token') + return JWT Bearer & user JSON
```

![Authentication and Subcontinent Geo Flow](docs/diagrams/auth_workflow.png)

### Repository Structure

```text
Clothing Exchange and Swap Marketplace/
├── .gitignore
├── README.md
├── render.yaml                             # Render Web Service deployment config
├── docs/
│   ├── diagrams/                           # High-resolution architectural PNG diagrams
│   │   ├── architecture.png
│   │   ├── auth_workflow.png
│   │   ├── er_diagram.png
│   │   └── swap_lifecycle.png
│   └── screenshots/                        # Captured desktop (1440x900) & mobile (390x844) views
│       ├── admin_dashboard.png
│       ├── admin_swaps.png
│       ├── chat_room.png
│       ├── conversations.png
│       ├── create_listing.png
│       ├── dashboard.png
│       ├── home_hero.png
│       ├── listing_details.png
│       ├── listings_grid.png
│       ├── login.png
│       ├── mobile_home.png
│       ├── mobile_listings.png
│       ├── register.png
│       └── swap_calculator.png
├── client/                                 # React 19 + Vite Frontend SPA
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vercel.json                         # SPA rewrite rules for Vercel
│   ├── vite.config.js                      # Local /api and /uploads proxy to :5000
│   └── src/
│       ├── App.jsx                         # Router, ScrollToTop, ProtectedRoute & AdminRoute
│       ├── index.css
│       ├── components/                     # BottomDock, Footer, ListingCard, Navbar, NotificationBell, ProtectedRoute, SwapCard
│       ├── context/AuthContext.jsx         # Auth state, Axios auth headers, Geo telemetry
│       ├── pages/                          # Home, Listings, ListingDetails, Create/EditListing, SwapCalculator,
│       │                                   # SwapDetails, Dashboard, Profile, Conversations, Chat, Login, Register
│       ├── pages/admin/                    # AdminDashboard, AdminUsers, AdminListings, AdminSwaps, AdminReports
│       └── utils/                          # apiConfig, calculator, formatCurrency, formatDate, imageFallback,
│                                           # locationService, subcontinent
└── server/                                 # Node.js + Express 5 + Socket.IO Backend
    ├── .env.example                        # Sanitized environment template
    ├── app.js                              # Express middleware pipeline, CORS, Helmet, routes
    ├── jest.config.js
    ├── package.json
    ├── server.js                           # HTTP server, MongoDB boot, Admin init, Socket.IO rooms
    ├── config/                             # cloudinary, corsConfig, db, subcontinentConfig
    ├── controllers/                        # admin, auth, listing, message, notification, swap, user
    ├── middleware/                         # authMiddleware (protect/adminOnly), errorMiddleware, uploadMiddleware
    ├── models/                             # Listing, Message, Notification, Report, Swap, User
    ├── routes/                             # adminRoutes, authRoutes, listingRoutes, notificationRoutes, swapRoutes, userRoutes
    ├── scripts/                            # seed.js, migrateToINR.js
    ├── services/                           # notificationService, swapMatchingService, valueCalculator
    ├── tests/api.test.js                   # 57 isolated integration & unit tests (node:test + supertest)
    └── __mocks__/sanitize-html.js
```

---

## Application Workflow

```
Geo Detection (South Asia) → Register / Login (JWT) → List Garment (Live ₹ INR Valuation)
    → Filter Swap Grid / Check Fair Match (/listings/:id) → Compare Parity (/calculator)
        → Propose Swap (PENDING) → Negotiate via Socket.IO Chat (NEGOTIATING)
            → Accept Swap (ACCEPTED · ACID Lock -> PENDING_SWAP) → Complete Barter (COMPLETED -> SWAPPED)
```

![Swap FSM and ACID Transaction Lifecycle](docs/diagrams/swap_lifecycle.png)

---

## Installation & Local Setup

### Prerequisites

- **Node.js** `v20+` (verified in development on `v24.15.0`)
- **npm** `v10+`
- **MongoDB** (local Community Server or **MongoDB Atlas** cluster)
- **Git**

### 1. Clone Repository

```bash
git clone https://github.com/Nityam43/Clothing-Exchange-and-Swap-Marketplace.git
cd "Clothing Exchange and Swap Marketplace"
```

### 2. Backend Setup (`server/`)

```bash
cd server
npm install
```

Create your local environment file from [server/.env.example](server/.env.example):

```bash
# macOS / Linux
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Edit `server/.env` with your local or MongoDB Atlas connection string (`MONGODB_URI`) and a strong `JWT_SECRET`.

*(Optional)* Populate the database with synthetic demonstration listings, users, and swaps (**warning:** running `seed.js` wipes existing `User`, `Listing`, `Swap`, and `Message` collections in the configured `MONGODB_URI`):

```bash
npm run seed
```

Start the backend server:

```bash
# Development mode (nodemon)
npm run dev

# Or production mode
npm start
```

Verify API health at `http://localhost:5000/api/health`.

### 3. Frontend Setup (`client/`)

Open a new terminal from the repository root:

```bash
cd client
npm install
npm run dev
```

Vite serves the frontend on **`http://localhost:5173`** and proxies `/api` and `/uploads` requests directly to `http://localhost:5000` (configured in [client/vite.config.js](client/vite.config.js)).

---

## Environment Variables

| Scope | Variable | Purpose | Example Placeholder |
| :--- | :--- | :--- | :--- |
| Server | `PORT` | HTTP server port | `5000` |
| Server | `NODE_ENV` | Controls logging, cookie `secure`/`sameSite`, and error stacks | `development` or `production` |
| Server | `MONGODB_URI` | MongoDB connection string for API, `seed.js`, and `migrateToINR.js` | `mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/clothing-swap` |
| Server | `TEST_MONGODB_URI` | Optional MongoDB URI overriding ephemeral `MongoMemoryServer` in tests | `mongodb://127.0.0.1:27017/clothing-swap-test` |
| Server | `JWT_SECRET` | Secret key for signing and verifying JWT auth tokens | `replace_with_strong_random_secret` |
| Server | `JWT_EXPIRE` | JWT lifetime duration | `7d` |
| Server | `CLIENT_URL` | Comma-separated allowed frontend origin(s) appended to CORS allowlist | `http://localhost:5173,https://your-app.vercel.app` |
| Server | `SERVER_URL` | Optional public backend origin prefix for local `/uploads` image URLs | `http://localhost:5000` |
| Server | `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud identifier (falls back to disk if omitted/`demo`) | `your_cloudinary_cloud_name` |
| Server | `CLOUDINARY_API_KEY` | Cloudinary API key | `your_cloudinary_api_key` |
| Server | `CLOUDINARY_API_SECRET` | Cloudinary API secret | `your_cloudinary_api_secret` |
| Client | `VITE_API_URL` | Optional override for API and Socket.IO base URL (`apiConfig.js`) | `https://clothing-exchange-and-swap-marketplace.onrender.com` |

---

## API Documentation

All endpoints return JSON payloads wrapped with `{ "success": true | false, ... }`. Protected endpoints accept either an HTTP-only `token` cookie or `Authorization: Bearer <token>`.

### System & Health
| Method | Endpoint | Access | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/` | Public | Service metadata banner (`version`, `environment`, `health`) |
| `GET` | `/api/health` | Public | Health check returning `{ "status": "ok", "environment": "..." }` |

### Authentication (`/api/auth`)
*`POST /register` and `POST /login` enforce `express-rate-limit` (`20` requests per `15` minutes).*

| Method | Endpoint | Access | Description |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/auth/register` | Public | Register user (`name`, `email`, `password`, optional `city`, `state`, `country` — Subcontinent `422` validated). |
| `POST` | `/api/auth/login` | Public | Authenticate user, sync detected South Asian location if provided, return user + `wardrobeValue` + JWT. |
| `POST` | `/api/auth/logout` | Public | Clear `token` HTTP-only cookie. |
| `GET` | `/api/auth/me` | `protect` | Fetch current authenticated user with aggregated active `wardrobeValue`. |

### Users (`/api/users`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/users/me/listings` | `protect` | List authenticated user's non-removed garments. |
| `GET` | `/api/users/me/swaps` | `protect` | List authenticated user's swaps as requester or receiver. |
| `GET` | `/api/users/:id` | Public | Fetch public profile (excludes `password`) plus `{ listings, swaps, wardrobeValue }`. |
| `PUT` | `/api/users/profile` | `protect` | Update `name`, `bio`, `city`, `state`, `country` (Subcontinent validated), and optional `profileImage` upload. |

### Garment Listings (`/api/listings`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/listings` | Public | Query listings with `search`, `category`, `size`, `condition`, `city`, `state`, `country`, `brand`, `owner`, `minValue`, `maxValue`, `sort`, `page`, `limit`. |
| `GET` | `/api/listings/my` | `protect` | Fetch listings owned by current user (`status !== 'REMOVED'`). |
| `GET` | `/api/listings/:id/suggestions` | Public | Ranked Top 10 swap match candidates via `swapMatchingService.js`. |
| `GET` | `/api/listings/:id` | Public | Detailed listing document with populated owner profile metadata. |
| `POST` | `/api/listings` | `protect` | Create listing (`multipart/form-data`, max `5` `images`); auto-calculates or validates custom INR value. |
| `PUT` | `/api/listings/:id` | `protect` | Update owned listing (`IDOR`-checked; blocks editing `SWAPPED` pieces). |
| `DELETE` | `/api/listings/:id` | `protect` | Soft-delete listing (`status = 'REMOVED'`, `IDOR`-checked). |

### Swaps & Real-Time Chat (`/api/swaps`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/swaps` | `protect` | Propose swap (`offeredItemId`, `requestedItemId`, `message`); prevents self-swaps and duplicate active pairs. |
| `GET` | `/api/swaps` | `protect` | List user's swaps; filterable via `?status=` and `?type=incoming\|sent`. |
| `GET` | `/api/swaps/conversations` | `protect` | Fetch all active swap channels with `lastMessage` and `unreadCount`. |
| `GET` | `/api/swaps/:id` | `protect` | Fetch single swap with fairness variance (`label`, `percentage`, `difference`); IDOR-restricted to participants/admin. |
| `PATCH` | `/api/swaps/:id/negotiate` | `protect` | Transition `PENDING -> NEGOTIATING`. |
| `PATCH` | `/api/swaps/:id/accept` | `protect` | Receiver-only transition `-> ACCEPTED`; locks items to `PENDING_SWAP` and cancels conflicting swaps via ACID session. |
| `PATCH` | `/api/swaps/:id/reject` | `protect` | Receiver-only transition `-> REJECTED`. |
| `PATCH` | `/api/swaps/:id/cancel` | `protect` | Participant/admin abort `-> CANCELLED`; unlocks any `PENDING_SWAP` items back to `AVAILABLE`. |
| `PATCH` | `/api/swaps/:id/complete` | `protect` | Participant completion `-> COMPLETED`; transitions items to `SWAPPED` and increments `successfulSwaps`. |
| `GET` | `/api/swaps/:swapId/messages` | `protect` | Fetch ordered chat thread and mark unread incoming messages as read. |
| `POST` | `/api/swaps/:swapId/messages` | `protect` | Sanitize text via `sanitize-html`, save message, advance `PENDING -> NEGOTIATING`, trigger notification. |

### Notifications & Admin RBAC (`/api/notifications`, `/api/admin`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/notifications` | `protect` | Recent 50 notifications + `unreadCount`. |
| `PATCH` | `/api/notifications/read-all` | `protect` | Mark all notifications for user as read. |
| `PATCH` | `/api/notifications/:id/read` | `protect` | Mark a single notification as read. |
| `GET` | `/api/admin/dashboard` | `protect + adminOnly` | Platform KPIs, `categoryStats`, `swapStats`, `dailyListings`, `conversionRate`. |
| `GET` | `/api/admin/users` | `protect + adminOnly` | Paginated user directory with name/email search. |
| `PATCH` | `/api/admin/users/:id/suspend` | `protect + adminOnly` | Deactivate non-admin user (`isActive: false`). |
| `PATCH` | `/api/admin/users/:id/activate` | `protect + adminOnly` | Reactivate suspended user (`isActive: true`). |
| `GET` | `/api/admin/listings` | `protect + adminOnly` | Admin paginated catalog with text search and status filter. |
| `DELETE` | `/api/admin/listings/:id` | `protect + adminOnly` | Soft-remove any listing (`REMOVED`). |
| `GET` | `/api/admin/swaps` | `protect + adminOnly` | Audit all swap agreements with status filtering. |
| `GET` | `/api/admin/reports` | `protect + adminOnly` | Paginated dispute tickets (`OPEN`, `UNDER_REVIEW`, `RESOLVED`, `REJECTED`). |
| `PATCH` | `/api/admin/reports/:id` | `protect + adminOnly` | Update report status and moderator `adminNote`. |

<details>
<summary>Verified Request & Response Example (<code>POST /api/swaps</code>)</summary>

**Request Body:**
```json
{
  "offeredItemId": "67a1f0b2c9a12b0012345678",
  "requestedItemId": "67a1f0b2c9a12b0087654321",
  "message": "Pit-to-pit fits true M. Open to BlueDart or local Bengaluru handoff."
}
```

**Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Swap request sent successfully",
  "data": {
    "swap": {
      "_id": "67a1f19ec9a12b00abcdef01",
      "status": "PENDING",
      "offeredValue": 1110,
      "requestedValue": 940
    }
  }
}
```

</details>

---

## Database Design

Six relational Mongoose collections model swapper identities, garment inventory, atomic barters, chat threads, notifications, and moderation reports:

```mermaid
erDiagram
    USER ||--o{ LISTING : "owns (owner)"
    USER ||--o{ SWAP : "participates (requester / receiver)"
    LISTING ||--o{ SWAP : "exchanged (offeredItem / requestedItem)"
    SWAP ||--o{ MESSAGE : "contains (swap)"
    USER ||--o{ NOTIFICATION : "receives (user)"
    USER ||--o{ REPORT : "submits / reported"
    LISTING ||--o{ REPORT : "flagged (listing)"
```

![MongoDB Collections ER Diagram](docs/diagrams/er_diagram.png)

- **`User` ([User.js](server/models/User.js)):** Stores `name`, unique lowercase `email`, bcrypt `password` (`select: false`, stripped in `toJSON()`), `profileImage`, `bio`, `city`, `state`, `country` (South Asia enum, default `'India'`), `role` (`USER` | `ADMIN`), `isActive`, and `successfulSwaps`.
- **`Listing` ([Listing.js](server/models/Listing.js)):** References `owner`; validates `category` (`13` enums), `size` (`7` enums), `condition` (`New`, `Like New`, `Good`, `Fair`), `estimatedValue` (non-negative INR), `country` (South Asia enum), and `status` (`AVAILABLE`, `PENDING_SWAP`, `SWAPPED`, `REMOVED`). Uses `{ status: 1, city: 1, category: 1 }`, full-text `{ title: 'text', brand: 'text', description: 'text' }`, `owner`, and `estimatedValue` indexes.
- **`Swap` ([Swap.js](server/models/Swap.js)):** Snapshots `offeredValue` and `requestedValue` at proposal creation; enforces `optimisticConcurrency: true` (`__v` version check) and indexes participant/item pairs for fast double-booking checks.
- **`Message` ([Message.js](server/models/Message.js)), `Notification` ([Notification.js](server/models/Notification.js)), `Report` ([Report.js](server/models/Report.js)):** Store ordered chat logs (`{ swap: 1, createdAt: 1 }`), indexed user alert feeds (`{ user: 1, isRead: 1, createdAt: -1 }`), and moderation ticket statuses.

---

## Security Considerations

### Implemented Safeguards
- **Password Hashing:** `bcryptjs` with `genSalt(12)` inside `User` pre-save hooks; `select: false` and custom `toJSON()` omit password hashes from responses.
- **Session & Token Handling:** Signed JWTs (`JWT_EXPIRE=7d`) transmitted via `httpOnly` cookies (`secure: true`, `sameSite: 'none'` in production) with `Authorization: Bearer` header fallback for cross-origin Vercel-to-Render deployments.
- **Rate Limiting & HTTP Headers:** `helmet` (`crossOriginResourcePolicy: 'cross-origin'`) paired with `express-rate-limit` restricting `POST /api/auth/register` and `/api/auth/login` to `20` requests per `15` minutes.
- **Dynamic CORS Policy:** [corsConfig.js](server/config/corsConfig.js) shares allowlist logic across Express HTTP and Socket.IO WebSockets (`CLIENT_URL`, configured Vercel origins, `*.vercel.app` previews, and localhost ports).
- **XSS Sanitization & IDOR Controls:** Every chat payload is stripped of HTML tags (`sanitize-html` with `allowedTags: []`) before persistence; controller ownership checks reject unauthorized reads/edits across listings, swaps, messages, and notifications (`HTTP 403`).
- **Environment Protection:** Sensitive secrets stay in `server/.env` (excluded via `.gitignore`), and [server/.env.example](server/.env.example) contains non-secret placeholders only.

### Known Security Limitations & Recommended Hardening
- **Startup Admin Initialization:** [server/server.js](server/server.js#L16-L25) currently seeds a default admin user on database connection if missing; for hardened production deployments, replace startup seeding with an explicit CLI setup script driven by runtime environment secrets.
- **Input Schema Standardization:** Validation currently combines manual checks and Mongoose validators; migrating route payloads to dedicated `express-validator` schemas will enforce stricter field sanitization uniformly.
- **MIME & Magic-Byte File Validation:** Upload filtering inspects `file.mimetype` only; adding binary magic-byte verification would harden multipart image ingestion further.
- **Account Recovery & Verification:** Email verification tokens and password-reset flows are not yet implemented.

---

## Testing & Quality Assurance

### Automated Test Suite & Static Checks

Run backend unit and HTTP integration tests (isolated automatically onto `MongoMemoryServer` via local MongoDB unless `TEST_MONGODB_URI` is set—safe to run without modifying production data):

```bash
cd server
npm test
```

Run frontend static lint and production compilation checks:

```bash
cd client
npm run lint
npm run build
```

**Latest Verified Local Run Results (prior to final documentation-only commits):**
- `cd server && npm test`: **57 / 57 assertions passed** across **9 suites** (`Auth APIs`, `Listing APIs`, `Swap Lifecycle`, `Chat / Message APIs`, `Notification APIs`, `User Profile APIs`, `Admin RBAC APIs`, `Health & 404`, and `Indian Subcontinent & INR Valuation`).
- `cd client && npm run lint`: **0 errors** (`81` minor style/react-compiler warnings across `38` files via `oxlint`).
- `cd client && npm run build`: **0 errors** (`2,328` Vite modules compiled cleanly).

### Manual Verification Walkthrough
1. Register a user account using an Indian Subcontinent nation vs. a non-Subcontinent nation to confirm `HTTP 422` regional enforcement.
2. Create a garment listing with sample values and confirm the deterministic INR valuation updates cleanly on Category/Brand/Condition changes.
3. Open a bilateral swap between two test accounts, confirm `PENDING_SWAP` lock and automatic competing-swap cancellation upon acceptance, verify Socket.IO messaging, and verify `SWAPPED` finality on completion.

---

## Challenges & Engineering Decisions

- **Cross-Origin Auth & API Routing Between Vercel & Render:** Because static Vite builds deployed to Vercel run on a different origin than the Render Node API, relying only on hardcoded `localhost` URLs caused `ERR_CONNECTION_REFUSED`, and same-site cookies alone fail across cross-site clients without compatible settings. Introducing [apiConfig.js](client/src/utils/apiConfig.js), shared [corsConfig.js](server/config/corsConfig.js), `sameSite: 'none'`, and Axios/Socket.IO Bearer fallbacks resolved cross-origin REST and WebSocket routing.
- **ACID Concurrency vs. Standalone MongoDB Compatibility:** Multi-document `mongoose.startSession().withTransaction()` prevents double-swaps on MongoDB Atlas replica sets, but throws errors on single-node standalone `mongod` setups. Implementing `canUseTransactions()` inside [swapController.js](server/controllers/swapController.js) executes ACID sessions wherever replica sets are active while allowing local development and test execution to run cleanly.
- **Calibrating Garment Parity in INR Without Distortion:** Early pricing benchmarks reflected USD magnitudes, producing skewed values across mid-range South Asian apparel. Aligning `BASE_VALUES`, Indian Subcontinent brand recognition, and `₹10` rounding rules across frontend preview math and backend persistence removed pricing divergence.
- **Eliminating Chat Page Auto-Scroll & Back-Arrow Mismatches:** Using `scrollIntoView()` inside a 3-second polling interval containing a stale `messages.length` closure caused the outer browser viewport to jump downward repeatedly, while the chat header's `<ArrowLeft />` pointed to `/swaps/:id` rather than `/chat`. Scoping scroll strictly to the internal message pane (`messagesContainerRef`) with ref-tracked message counts and routing `<ArrowLeft />` directly to `/chat` (`Conversations.jsx`) fixed both navigation and layout stability.

---

## Future Improvements

The following enhancements build cleanly upon the verified current architecture:

1. **Geospatial `2dsphere` Radius Indexing:** Store GeoJSON `[longitude, latitude]` coordinates on `Listing` documents so the `Hyper-Local Radar 5-25 km` toggle executes real MongoDB `$near` distance filtering.
2. **User Dispute Submission Modal & Route:** Expose an authenticated `POST /api/reports` endpoint and UI action button on listings/swaps to feed user-submitted reports directly into the existing `/admin/reports` moderation queue.
3. **Structured Courier Tracking UI:** Build form inputs and API endpoints around the existing `exchangeMethod`, `exchangeLocation`, and `shippingDetails` schema fields on `Swap.js`.
4. **Password Recovery & Email Verification:** Add time-limited verification and reset token flows in `authController.js`.
5. **AI Garment Condition & Defect Assist:** Optional computer-vision pre-screening during upload to suggest garment category and wear grade.

---

## Internship Contribution

- **Internship Context:** Developed under the **Full-Stack Web Development** internship track with **Unified Mentor Private Limited** (`[Internship Duration: Dates Required]`).
- **Verified Engineering Work Present in Repository:** Full-stack MERN implementation spanning the React 19 UI layer, Express 5 REST API and Socket.IO WebSocket integration, 6 Mongoose schemas with transactional swap state transitions, Indian Subcontinent regional scoping (`subcontinentConfig.js`, `subcontinent.js`), deterministic INR valuation calibration and database migration (`migrateToINR.js`), isolated 57-case API test suite, Vercel/Render deployment setup, and technical documentation.

---

## Learning Outcomes

Working across the full engineering lifecycle of AETHER//SWAP reinforced practical capabilities in:

- Designing decoupled React 19 + Express 5 + MongoDB full-stack applications with predictable REST contracts and WebSocket synchronization.
- Implementing finite state machines and optimistic concurrency / ACID multi-document session workflows to prevent race conditions.
- Securing multi-role web APIs with `bcryptjs`, dual HTTP-only cookie + Bearer JWT authentication, rate limiting, CORS origin policies, XSS sanitization, and IDOR checks.
- Diagnosing production deployment, IP geolocation, cross-origin networking, and UI regression bugs using automated tests (`node --test`, `supertest`, `MongoMemoryServer`) and headless browser validation.

---

## Author & Contact

**Nityam Savaliya**  
- GitHub: [@Nityam43](https://github.com/Nityam43)  
- LinkedIn: [nityam-savaliya](https://www.linkedin.com/in/nityam-savaliya/)  
- Email: `[Add Contact Email]`

Thank you for exploring **AETHER//SWAP**. Feedback, code reviews, and architectural discussions from engineers, recruiters, and fellow developers are welcome via GitHub issues or pull requests.

---

## License

This repository currently has **no `LICENSE` file** and does not declare an explicit open-source license.

# Product Requirements Document (PRD)
## AETHER//SWAP: Circular Clothing Exchange &amp; Barter Marketplace

**Version:** 2.0 (Production & Deployment Ready)  
**System Architecture:** MERN Stack (MongoDB, Express, React, Node.js) + Socket.IO + Cloudinary / Local Multi-tier Fallback  
**Design Theme:** Cyber Dark &amp; Neo-Editorial Futurism (`#08080d`, `#c8ff00`, `Syne`, Glassmorphism)  

---

## 1. Executive Summary &amp; Vision
The fashion industry accounts for 10% of global carbon emissions and over 92 million tons of textile waste annually. **AETHER//SWAP** is a zero-currency, community-driven digital barter network engineered to eliminate textile waste and liberate high-quality apparel from closets. By combining deterministic Swap Value Points (SVP), hyper-local geolocation telemetry, and encrypted peer-to-peer negotiation rooms, AETHER//SWAP transforms wardrobe rotation into an equitable, eco-conscious circular economy.

---

## 2. Key Performance Indicators (KPIs)
The platform measures circulatory velocity and community health via:
1. **Total Published Pieces (Listings):** Volume of digitized garments active across city nodes.
2. **Successful Swap Transactions:** Total number of completed bilateral exchanges reaching `COMPLETED` lifecycle state.
3. **Swap Request Conversion Rate:** $\frac{\text{Completed Swaps}}{\text{Total Swap Proposals}} \times 100\%$ — tracked directly on the Admin Telemetry Dashboard.
4. **Active Swapper Nodes (User Engagement):** Monthly and weekly active users engaging in listings, proposals, and encrypted negotiations.
5. **Ecological Impact Metrics:**
   - **Textile Waste Diverted:** $1.8 \text{ kg} \times \text{Completed Swaps}$
   - **Water Saved:** $2,700 \text{ Liters} \times \text{Completed Swaps}$
   - **CO2 Emissions Avoided:** $14.5 \text{ kg} \times \text{Completed Swaps}$

---

## 3. Assumptions &amp; Constraints
### 3.1 Assumptions
- Swappers are willing to exchange garments without monetary consideration (100% zero-currency barter).
- Users upload accurate fit photographs, dimensions, and honest condition ratings.
- Inter-city delivery is supported via third-party national couriers (Delhivery, BlueDart, DTDC, India Post) or intra-city hyper-local meetups.

### 3.2 Constraints
- **Garment Quality Verification:** Pre-trade validation relies on detailed photographs and in-chat provenance verification between users.
- **Fairness Parity:** Trade equity is guided by the algorithmic Swap Value Points (SVP) engine, with final consensus established through peer negotiation.
- **Logistics Costs:** Courier shipping fees are split or handled bilaterally between swappers.

---

## 4. System Architecture &amp; Data Models

```
   ┌──────────────────────────────────────────────────────────────┐
   │                     Client (React 19 + Vite)                 │
   │  - Tailwind CSS + Glassmorphism UI (Syne + JetBrains Mono)   │
   │  - Socket.IO Client (Real-time P2P encrypted chat)           │
   │  - Axios withCredentials + JWT Local Fallback                │
   └──────────────────────────────┬───────────────────────────────┘
                                  │ HTTPS / WSS
                                  ▼
   ┌──────────────────────────────────────────────────────────────┐
   │                   Express.js 5.x API Server                  │
   │  - Helmet (Cross-Origin Resource Policy) & Rate Limiting     │
   │  - JWT Cookie-Parser & Bearer Token Authentication           │
   │  - Multer Memory Engine + Cloudinary & Local Fallback Store  │
   │  - Socket.IO Server with Handshake Auth & Cookie Resolver    │
   └──────────────────────────────┬───────────────────────────────┘
                                  │
                                  ▼
   ┌──────────────────────────────────────────────────────────────┐
   │                      MongoDB 7.x Database                    │
   │  - Users: Passwords hashed via Bcrypt (10 rounds)            │
   │  - Listings: Geo-indexed, status FSM, SVP points             │
   │  - Swaps: Optimistic Concurrency + Transaction locks         │
   │  - Messages: Sanitized HTML (XSS prevention)                 │
   │  - Reports & Notifications: Real-time telemetry signals      │
   └──────────────────────────────────────────────────────────────┘
```

### 4.1 Data Entities
- **User:** `name`, `email`, `password`, `profileImage`, `bio`, `city`, `state`, `role` (`USER` / `ADMIN`), `isActive`, `successfulSwaps`.
- **Listing:** `owner`, `title`, `description`, `category` (13 enum options), `brand`, `size`, `condition`, `images`, `estimatedValue` (SVP), `city`, `state`, `status` (`AVAILABLE`, `PENDING_SWAP`, `SWAPPED`, `REMOVED`).
- **Swap (FSM):** `requester`, `receiver`, `offeredItem`, `requestedItem`, `offeredValue`, `requestedValue`, `status` (`PENDING` $\to$ `NEGOTIATING` $\to$ `ACCEPTED` $\to$ `COMPLETED`, or `REJECTED` / `CANCELLED`).
- **Message:** `swap`, `sender`, `receiver`, `message` (XSS-sanitized), `read`.
- **Report:** `reporter`, `reportedUser`, `listing`, `reason`, `description`, `status` (`OPEN`, `UNDER_REVIEW`, `RESOLVED`, `REJECTED`), `adminNote`.

---

## 5. Core Features &amp; User Journeys

### 5.1 8 Interconnected Web Applications
1. **Landing &amp; Discovery (`/`):** Hero with environmental impact counters, live marquee swap ticker, hyper-local radar filter (5–25 km vs National Courier), and interactive product grid.
2. **Clothing Listings Matrix (`/listings`):** Real-time multi-facet filter by Category, Size, Condition, City radar, and SVP point range slider.
3. **Item Details Page (`/listings/:id`):** High-resolution image viewport, provenance specs, SVP valuation banner, algorithmic nearby swap suggestions, and modal barter proposal launcher.
4. **Swap Value Points (SVP) Engine (`/calculator` &amp; in-form):** Live side-by-side trade parity calculator with step-by-step formula breakdown:
   $$\text{SVP} = \text{Base Value} \times \text{Brand Multiplier} \times \text{Condition Multiplier}$$
5. **Create &amp; Edit Listing Form (`/listings/create`, `/listings/:id/edit`):** Multi-file photo uploader, category picker, and customizable estimated swap value with instant auto-calculation preview.
6. **Encrypted Negotiation Chat (`/chat`, `/chat/:id`):** Real-time Socket.IO socket rooms with typing telemetry, instant message delivery, unread counts, and "Resume Previous Chat" smart memory.
7. **Control Grid Dashboard (`/dashboard`):** Wardrobe inventory, incoming signals, outbound proposals, and multi-filter Cycle History with completed volume metrics.
8. **Admin Management Panel (`/admin`):**
   - **Overview:** Network KPIs, category distribution velocity, swap conversion rate, ingest trends.
   - **Node Directory (`/admin/users`):** Account moderation, user activation and suspension toggles.
   - **Pieces Matrix (`/admin/listings`):** Review and delist inappropriate listings.
   - **Swaps Monitor (`/admin/swaps`):** Full monitoring of bilateral barter transactions and contract states.
   - **Reports &amp; Disputes (`/admin/reports`):** Dispute resolution workflow with custom admin review notes.

---

## 6. Security &amp; Robustness Controls
- **IDOR Protection:** Ownership validation on all listing modifications, deletions, swap approvals, and message lookups.
- **Race Condition Immunity:** When a swap is accepted, both pieces are atomically set to `PENDING_SWAP`, and all other concurrent proposals for those pieces are auto-cancelled.
- **XSS Sanitization:** `sanitize-html` cleanses chat inputs against script injections.
- **Image Resilience:** Dual-tier storage tries Cloudinary first; if credentials lack write permissions, it transparently stores files to local static storage (`/uploads/`) with zero user interruption.
- **Session Continuity:** JWT token verification supports both `httpOnly` secure cookies and handshake header token resolvers for Socket.IO.

---

## 7. Future Enhancements Roadmap
1. **AI Vision Verification:** Auto-detect fabric wear, stains, and verify authenticity via Gemini Vision models.
2. **Mobile Application:** React Native / Expo cross-platform iOS &amp; Android companion.
3. **Integrated Courier API:** In-app label generation and live consignment tracking via Shiprocket / Delhivery APIs.
4. **Community Fashion Groups:** Hyper-local neighborhood closets and college campus barter circles.
5. **Sustainability Badges &amp; Carbon Credits:** Exportable green certificates acknowledging personal textile waste diversion.

---

## 8. Deployment &amp; Live Evaluation Guide
- **Client Build:** Vite production bundle with Tailwind CSS output.
- **Server Runtime:** Node.js 18+ / 24+ with Express.
- **Database:** MongoDB Atlas / Local MongoDB instance.
- **Credentials for Evaluation:**
  - **Admin Node:** `admin@swapgrid.com` / `Admin@123`
  - **Swapper Test Node:** `ishaan@example.com` / `password123`

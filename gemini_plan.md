# Enterprise-Grade Clothing Exchange & Swap Marketplace
**Execution Protocol: Antigravity (MNC/FAANG Production Standard)**

## 1. Project Overview
Build a full-stack, enterprise-grade web application called **Clothing Exchange & Swap Marketplace**.
The platform allows users to exchange clothes directly with other users via a barter/swap model.

The system must handle concurrency safely, enforce strict data integrity, and prevent double-swapping anomalies standard in distributed environments.

## 2. Primary Goal
Create a **production-quality, fully functional, responsive, and secure web application**.
All features must be backed by strict backend validation, authorization boundaries (preventing IDOR), and atomic database operations.

## 3. Required Technology Stack
* **Frontend:** React.js, React Router, Tailwind CSS, Axios, Context API.
* **Backend:** Node.js, Express.js.
* **Database:** MongoDB & Mongoose (utilizing ACID Transactions for state changes).
* **Authentication:** JWT (HTTP-only cookies), bcryptjs.
* **Images:** Cloudinary.
* **Real-time:** Socket.IO (with Redis Pub/Sub adapter for horizontal scalability).
* **Deployment:** Vercel (Frontend), Render/AWS (Backend), MongoDB Atlas.

## 4. Project Architecture
Maintain strict separation of concerns.
```text
clothing-swap-marketplace/
├── client/          # React frontend
├── server/          # Express backend (Stateless)
│   ├── config/      # Env & DB configuration
│   ├── controllers/ # Request/Response handling
│   ├── middleware/  # Auth, RBAC, Validation
│   ├── models/      # Mongoose Schemas (with optimistic locking)
│   ├── routes/      # Express Router definitions
│   ├── services/    # Core business logic (Transactions, FSM)
│   ├── validators/  # Zod/Joi schemas
│   └── app.js
└── docs/            # Module documentation blueprints
```

---

## 5. User Roles & Authentication
* **USER:** Can manage profiles, listings, initiate/negotiate swaps, and chat.
* **ADMIN:** Complete oversight, dispute resolution, platform analytics, and moderation.
* **Security:** RBAC must be strictly enforced at the routing layer. APIs referencing specific IDs (`:swapId`, `:listingId`) MUST verify the authenticated user is an authorized participant/owner (Zero IDOR tolerance).

---

## 6. Finite State Machine (FSM): Swap Lifecycle
Swaps must strictly adhere to this immutable state transition matrix. Any transition not explicitly defined here must return `409 Conflict`.

```text
[ DRAFT/NONE ] ──> PENDING
                     │
         ┌───────────┼───────────┐
         ▼           ▼           ▼
    NEGOTIATING  REJECTED    CANCELLED
         │
         ▼
     ACCEPTED ──> CANCELLED (Before fulfillment)
         │
         ▼
     COMPLETED
```

* **PENDING:** Request submitted. Items are `AVAILABLE`. Active proposal counter increments.
* **NEGOTIATING:** Counter-proposals/chat active.
* **ACCEPTED:** Mutual agreement. **Both listings immediately lock to `PENDING_SWAP`**. All competing pending swap requests for either item are automatically cancelled.
* **REJECTED:** Target rejected. Items remain `AVAILABLE`.
* **CANCELLED:** Initiator withdrew, or auto-cancelled by the system.
* **COMPLETED:** Physical exchange confirmed. Both items lock to `SWAPPED`.

---

## 7. Core Database Models

### User
Fields: `name`, `email` (unique index), `password` (hashed), `profileImage`, `city`, `state`, `role` (USER/ADMIN), `isActive`.

### Listing
Fields: `owner` (Ref User), `title`, `description`, `category`, `brand`, `condition`, `images`, `estimatedValue`, `status`.
* *Indexes required:* `{ status: 1, city: 1, category: 1 }`, `{ title: 'text', brand: 'text' }`.

### Swap (Concurrency Critical)
Fields: `requester` (Ref User), `receiver` (Ref User), `offeredItem` (Ref Listing), `requestedItem` (Ref Listing), `status` (Enum), `exchangeMethod`.
* *Optimistic Locking:* Must utilize `__v` or explicit versioning to prevent race conditions during updates.

---

## 8. Concurrency & Business Rules (ACID Requirements)
The most critical failure point in a swap marketplace is the "Double-Swap Anomaly" (e.g., User A swaps an item simultaneously to B and C due to network latency). 

**Rule 1: Atomic Acceptances**
When a swap transitions to `ACCEPTED` or `COMPLETED`, the operation MUST run inside a **MongoDB Transaction** (`session.withTransaction()`).
1. Lock the Swap document.
2. Atomically verify both `offeredItem` and `requestedItem` are `status: 'AVAILABLE'`.
3. Update both items to `PENDING_SWAP`.
4. Update Swap to `ACCEPTED`.
5. Run `updateMany` to mark all other `PENDING` swaps involving these two items as `CANCELLED`.
6. Commit transaction. If any step fails, abort.

**Rule 2: Authorization Boundaries**
Never trust frontend data for status transitions. The backend determines if `req.user._id` has permission to mutate a record.

---

## 9. Valuation Engine & Matching
The system calculates a deterministic fairness score to guide users, but does not strictly block "unfair" swaps.
`Estimated Value = Base Value × Brand Multiplier × Condition Multiplier`
* Base: T-Shirt (₹300), Jeans (₹800), Jacket (₹1200).
* Brand: Generic (0.8), Mid (1.0), Premium (1.3).
* Condition: New (1.0), Good (0.7), Fair (0.5).

---

## 10. Real-Time Chat System (Socket.IO)
Chat is isolated exclusively to the two users in an active swap.
* **Room Architecture:** Users join rooms named `swap:${swapId}`.
* **Authentication:** Sockets must authenticate via JWT during handshake. 
* **Validation:** Backend queries the DB upon `join` to ensure `socket.userId` is either the `requester` or `receiver`.
* **Scalability:** For multi-instance deployment, implement `@socket.io/redis-adapter` so messages route across instances.

---

## 11. API Specification & Testing Matrix
All development phases must pass these assertions before deployment.

### Auth & Identity APIs
* `POST /api/auth/register`: Must reject duplicates (`409`), require strong passwords (`422`), set HTTP-only cookie.
* `POST /api/auth/login`: Brute-force protection via rate-limiting (`429`). Must reject suspended accounts (`403`).
* `GET /api/auth/me`: Must reject expired/tampered JWTs and clear cookies (`401`).

### Listing APIs
* `GET /api/listings`: Must support pagination and filtering. Reject negative page parameters.
* `POST /api/listings`: Limit to max 5 images. Enforce MIME type validation (prevent shell uploads).
* `PUT /api/listings/:id`: **IDOR Test:** Attempting to edit an item owned by another user MUST return `403 Forbidden`. Attempting to edit a `SWAPPED` item MUST return `409 Conflict`.

### Swap Lifecycle APIs
* `POST /api/swaps`: Must reject self-swaps (`400`), reject non-available items (`409`), and prevent duplicate active requests for the same item pair.
* `PATCH /api/swaps/:id/accept`: **Concurrency Test:** Two simultaneous requests to this endpoint for competing swaps MUST result in one `200 OK` and one `409 Conflict` (Transaction abort). Only the receiver can accept.
* `PATCH /api/swaps/:id/cancel`: Only the requester can cancel.
* `PATCH /api/swaps/:id/reject`: Only the receiver can reject.

### Chat APIs
* `GET /api/swaps/:id/messages`: **IDOR Test:** Third-party user attempts read -> `403 Forbidden`.
* `POST /api/swaps/:id/messages`: Must sanitize payload (XSS prevention) before broadcasting. Cannot message if swap is `CANCELLED`.

---

## 12. Phased Implementation Protocol
Do not build the entire app at once. Use this execution pipeline:

* **Phase 1 (Infra):** Node, Express, MongoDB Atlas, Mongoose, Error Handler, Winston/Morgan Logging.
* **Phase 2 (Auth):** User models, bcrypt, JWT middleware, RBAC rules.
* **Phase 3 (Listings):** Image upload via Cloudinary, CRUD APIs, DB Indexing, Valuation Engine.
* **Phase 4 (FSM & Swaps):** ACID Transactions, Swap Lifecycle, State Machine enforcement.
* **Phase 5 (Real-time):** Socket.io integration, Redis adapter, Chat isolation logic.
* **Phase 6 (Admin):** Dashboard, Moderation tools, Dispute APIs.
* **Phase 7 (Frontend):** React hooks, Context API, Tailwind layouts, Loading states, Error boundaries.
* **Phase 8 (Testing & Polish):** Jest/Supertest integration tests against API matrix.

## 13. Definition of Done
The project is complete ONLY when:
1. End-to-end flow is successful (Register -> Create -> Browse -> Propose -> Negotiate -> Accept -> Complete).
2. The "Double-Swap" anomaly is actively prevented by backend transactions.
3. Users cannot access or mutate each other's data (Zero IDORs).
4. Application is live, stable, and responsive on mobile/desktop browsers.
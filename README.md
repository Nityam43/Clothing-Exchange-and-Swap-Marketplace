# SwapStyle - Clothing Exchange Marketplace

SwapStyle is a full-stack sustainable fashion platform that allows users to seamlessly exchange clothes without spending money. It implements a secure barter system, deterministic value calculators, and real-time negotiation chat, backed by ACID-compliant transactions to prevent duplicate swaps.

## Features
- **User Authentication:** Secure JWT-based identity management.
- **Dynamic Listings:** Upload (via Cloudinary), filter, and search clothing.
- **Fairness Engine:** Estimates swap compatibility using brand, condition, and category matrix.
- **Finite State Machine:** Immutable swap lifecycle (`PENDING` -> `NEGOTIATING` -> `ACCEPTED` -> `COMPLETED`).
- **Real-Time Chat:** Socket.IO enabled negotiation rooms restricted to swap participants.
- **ACID Transactions:** Eliminates the "Double-Swap Anomaly" ensuring database integrity during exchanges.
- **Admin Dashboard:** Full RBAC (Role-Based Access Control) for moderation and analytics.

## Tech Stack
- **Frontend:** React 19, Tailwind CSS v3, Axios, React Router v7, Lucide Icons.
- **Backend:** Node.js, Express, Socket.IO.
- **Database:** MongoDB Atlas, Mongoose (with Transactions).
- **Services:** Cloudinary (Image storage).

## Installation

```bash
# 1. Clone repository
git clone <repository>
cd "Clothing Exchange and Swap Marketplace"

# 2. Setup Backend
cd server
npm install
cp .env.example .env
# Edit .env with your MongoDB URI, JWT Secret, and Cloudinary keys
npm run dev

# 3. Setup Frontend
cd ../client
npm install
npm run dev
```

## Running the Seed Script
To populate the database with test users and 20+ clothing items:
```bash
cd server
node scripts/seed.js
```
*Note: Test credentials are `alice@example.com` and `bob@example.com` with password `password123`.*

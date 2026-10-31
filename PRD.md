# Product Requirements Document (PRD)

## 1. Product Overview
SwapStyle is a digital clothing exchange marketplace aimed at reducing textile waste and providing cost-effective wardrobe updates through a direct barter model. 

## 2. Problem Statement
Fast fashion contributes to massive environmental waste, while high-quality sustainable fashion remains prohibitively expensive. Users have idle clothing in good condition that they cannot easily monetize or exchange.

## 3. Goals
- Create a secure, zero-currency exchange platform.
- Prevent "double-swap" race conditions.
- Provide a deterministic fairness calculator to guide users.

## 4. User Personas
- **The Sustainable Shopper (User):** Wants to refresh their wardrobe without buying new.
- **The Closet Clearer (User):** Wants to get rid of high-quality items they no longer wear.
- **The Platform Moderator (Admin):** Ensures safe transactions and removes fraudulent listings.

## 5. Functional Requirements
- Secure User Authentication (JWT).
- Image uploads (Cloudinary).
- Real-time Negotiation (Socket.IO).
- Complex Search & Filtering.
- Admin Moderation Dashboard.

## 6. Business Rules
- Users cannot swap with themselves or for items they already own.
- Duplicate active swap requests for the exact same two items are blocked.
- Swaps that reach ACCEPTED state lock both items via ACID transactions.
- Valuation Engine: `Base * Brand Multiplier * Condition = Estimate`.

## 7. Security Requirements
- All mutable operations require authentication.
- Zero IDOR tolerance (users cannot read/write each other's chats or manipulate state).
- Passwords hashed via Bcrypt.
- XSS prevention in chat input.

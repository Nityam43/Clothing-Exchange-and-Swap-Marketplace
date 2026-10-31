# Clothing Exchange & Swap Marketplace

## 1. Project Overview

Build a full-stack web application called **Clothing Exchange & Swap Marketplace**.

The platform allows users to exchange clothes directly with other users instead of buying or selling them for money.

The application should follow a **barter/swap marketplace model**:

1. User creates an account.
2. User creates a profile.
3. User lists clothes they no longer want.
4. Other users browse available clothing.
5. A user opens an item and proposes a swap using one of their own listed items.
6. The item owner reviews the proposal.
7. Both users can negotiate through chat.
8. Either user can accept/reject/cancel the swap.
9. Once accepted, the swap is marked as agreed.
10. Users can choose local exchange or shipping.
11. Completed swaps are stored in swap history.

The project should promote:

* Clothing reuse
* Sustainable fashion
* Reduced textile waste
* Community-driven exchanges
* Cost-effective access to clothing

---

# 2. Primary Goal

Create a **production-quality, fully functional, responsive web application**, not a static frontend prototype.

All major features must actually work.

The final application must include:

* Authentication
* User profiles
* Clothing listings
* Image uploads
* Clothing search/filtering
* Item details
* Swap requests
* Swap negotiation
* Real-time or near-real-time chat
* Swap value calculation
* Location-based matching
* Swap history
* Notifications
* Admin panel
* Validation
* Authorization
* Error handling
* Security
* Responsive UI
* Testing
* Deployment

Do NOT implement fake buttons, placeholder functionality, or UI elements that do nothing.

If a feature is displayed in the UI, implement its underlying functionality.

---

# 3. Required Technology Stack

Use the following stack unless there is a strong technical reason to change something.

## Frontend

* React.js
* JavaScript
* React Router
* Tailwind CSS
* Axios
* Context API or another lightweight state-management approach

Do not unnecessarily introduce Redux unless the application genuinely requires it.

## Backend

* Node.js
* Express.js

## Database

Use:

* MongoDB
* Mongoose

MongoDB is preferred because clothing listings, user profiles, swap requests, and chat data can evolve independently.

## Authentication

Use:

* JWT authentication
* bcrypt/bcryptjs for password hashing
* HTTP-only cookies where practical

Never store plaintext passwords.

## Images

Use a cloud image-storage solution such as:

* Cloudinary

Images should not be permanently stored directly inside MongoDB.

## Deployment

Recommended:

Frontend:

* Vercel

Backend:

* Render or another suitable production Node.js host

Database:

* MongoDB Atlas

If deployment constraints require another provider, use an equivalent service.

---

# 4. Project Architecture

Use a clean separation between frontend and backend.

Recommended structure:

```text
clothing-swap-marketplace/
│
├── client/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── routes/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── public/
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── validators/
│   ├── uploads/
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── README.md
├── PROJECT_INSTRUCTIONS.md
└── .gitignore
```

Keep frontend and backend responsibilities separate.

Do not put business logic directly inside React components.

Do not put large amounts of business logic directly inside Express route files.

---

# 5. UI/UX Direction

The application should look like a real modern sustainable-fashion marketplace.

The design should NOT look like a generic CRUD college project.

Use a clean, modern visual style.

Suggested design characteristics:

* Clean white/light backgrounds
* Green/natural accent colors
* Modern cards
* Rounded corners
* Good typography
* High-quality clothing images
* Clear CTA buttons
* Good spacing
* Responsive layouts
* Accessible contrast
* Consistent component design

The UI should communicate:

**Sustainable + Fashionable + Community-driven**

Avoid excessive animations.

Use subtle animations for:

* Card hover
* Modal opening
* Button feedback
* Page transitions
* Loading states

---

# 6. User Roles

There should be two primary roles.

## USER

Normal platform user.

Capabilities:

* Register
* Login
* Manage profile
* Create listings
* Edit listings
* Delete listings
* Browse listings
* Search listings
* Filter listings
* View item details
* Send swap requests
* Receive swap requests
* Negotiate
* Chat
* Accept/reject swaps
* View swap history
* View notifications

## ADMIN

Platform administrator.

Capabilities:

* View dashboard
* View users
* View listings
* Remove inappropriate listings
* Suspend users
* Monitor swaps
* Review reports/disputes
* View platform analytics

Admin pages must be protected by role-based authorization.

A normal user must never be able to access admin APIs simply by manually entering an admin URL.

---

# 7. Required Pages

The project must contain at least 6–8 interconnected pages.

Implement the following pages.

## Public Pages

### 1. Landing/Home Page

Route:

```text
/
```

Include:

* Hero section
* Explanation of clothing swapping
* Featured clothing
* How it works
* Sustainability benefits
* CTA to browse clothes
* CTA to create listing
* Footer

Example CTA:

> Give Your Clothes a Second Life.

---

### 2. Login Page

Route:

```text
/login
```

Fields:

* Email
* Password

Features:

* Validation
* Login
* Error messages
* Loading state
* Redirect after successful login

Provide link to registration.

---

### 3. Registration Page

Route:

```text
/register
```

Fields:

* Name
* Email
* Password
* Confirm password
* Location

Validation:

* Required fields
* Valid email
* Minimum password length
* Password confirmation
* Duplicate email prevention

Password must be hashed on the backend.

---

# 8. Main Application Pages

## 4. Clothing Listings Page

Route:

```text
/listings
```

Display available clothing items.

Each card should show:

* Image
* Item title
* Category
* Brand
* Size
* Condition
* Estimated swap value
* Location
* Owner
* Availability

Include:

### Search

Search by:

* Clothing name
* Brand
* Category

### Filters

* Category
* Size
* Brand
* Condition
* Location
* Minimum value
* Maximum value

### Sorting

* Newest
* Lowest value
* Highest value
* Nearby

Use pagination or infinite scrolling.

Do not load thousands of items at once.

---

# 9. Item Detail Page

Route:

```text
/listings/:id
```

Display:

* Multiple images
* Item title
* Description
* Category
* Brand
* Size
* Condition
* Estimated value
* Location
* Owner profile
* Listing date
* Availability status

Actions:

```text
Propose Swap
Message Owner
```

If the listing belongs to the current user:

```text
Edit Listing
Delete Listing
```

Do not allow users to send a swap request for their own item.

---

# 10. Create Listing Page

Route:

```text
/listings/create
```

Fields:

* Title
* Description
* Category
* Brand
* Size
* Condition
* Estimated swap value
* Location
* Images

Recommended categories:

* T-Shirt
* Shirt
* Jeans
* Trousers
* Jacket
* Hoodie
* Dress
* Skirt
* Shorts
* Sweater
* Shoes
* Accessories
* Other

Conditions:

* New
* Like New
* Good
* Fair

Image requirements:

* At least 1 image
* Maximum 5 images
* Validate file type
* Validate file size

After successful creation:

Redirect to item detail page.

---

# 11. Edit Listing

Route:

```text
/listings/:id/edit
```

Allow owner to modify:

* Title
* Description
* Category
* Brand
* Size
* Condition
* Value
* Images
* Availability

Only the listing owner or authorized admin can edit it.

---

# 12. User Dashboard

Route:

```text
/dashboard
```

Dashboard sections:

### Overview

Show:

* Active listings
* Pending swap requests
* Incoming requests
* Completed swaps
* Unread messages

### My Listings

Display user's listings.

### Incoming Swap Requests

Show requests received.

### Sent Swap Requests

Show requests sent.

### Swap History

Show:

* Completed
* Rejected
* Cancelled

### Recommended Swaps

Display potentially compatible listings.

---

# 13. Profile Page

Route:

```text
/profile/:id
```

Display:

* Profile image
* Name
* Location
* Member since
* Number of listings
* Number of successful swaps
* Rating/reputation if implemented

Do not expose sensitive personal information.

Never display:

* Password
* Authentication tokens
* Private system information

---

# 14. Swap Request Page

Route:

```text
/swaps/:id
```

This page represents one swap negotiation.

Display:

### User A Item

* Image
* Title
* Value
* Condition

### User B Item

* Image
* Title
* Value
* Condition

### Value Comparison

Example:

```text
Your item: ₹1,200
Requested item: ₹1,500

Difference: ₹300
```

Display a fairness indicator.

Example:

```text
Good Match
Slight Value Difference
Large Value Difference
```

Do not automatically reject a swap because of value difference.

Value is only a suggestion.

Users are free to negotiate.

---

# 15. Swap Request Lifecycle

Implement the following states:

```text
PENDING
NEGOTIATING
ACCEPTED
REJECTED
CANCELLED
COMPLETED
```

Example lifecycle:

```text
User A sends request
        ↓
PENDING
        ↓
Owner responds
        ↓
NEGOTIATING
        ↓
Both users agree
        ↓
ACCEPTED
        ↓
Items exchanged
        ↓
COMPLETED
```

A rejected request:

```text
PENDING
   ↓
REJECTED
```

A cancelled request:

```text
PENDING / NEGOTIATING
        ↓
CANCELLED
```

Once completed, the swapped listings should no longer be available for new swaps.

---

# 16. Swap Proposal Logic

When a user clicks:

```text
Propose Swap
```

Open a selection interface.

Show the user's own available listings.

User chooses one item.

Example:

```text
Target Item:
Nike Hoodie
Value: ₹1,500

Your Selected Item:
Levi's Jeans
Value: ₹1,400
```

Then:

```text
Send Swap Request
```

Before sending:

Validate:

* Target listing exists
* Target listing is available
* Current user is not owner
* Selected user listing belongs to current user
* Selected listing is available
* There is no duplicate active request between the same items/users

---

# 17. Swap Request Database Model

Recommended Swap model:

```text
Swap
├── requester
├── receiver
├── offeredItem
├── requestedItem
├── offeredValue
├── requestedValue
├── message
├── status
├── negotiationStartedAt
├── acceptedAt
├── completedAt
├── cancelledAt
├── exchangeMethod
├── exchangeLocation
├── shippingDetails
├── createdAt
└── updatedAt
```

Statuses:

```text
PENDING
NEGOTIATING
ACCEPTED
REJECTED
CANCELLED
COMPLETED
```

---

# 18. Negotiation Chat

Route:

```text
/chat/:swapId
```

Chat must be associated with a swap.

Users should NOT be able to message arbitrary users through this feature unless a valid conversation exists.

Chat should display:

* User name
* Profile image
* Messages
* Timestamp
* Message status
* Current swap status

Message examples:

```text
"Would you be okay with exchanging locally?"

"I can also offer my black jacket."

"Can we meet near the university?"
```

Allow:

* Send message
* Receive message
* Scroll history
* Message timestamps

If possible, implement real-time chat using:

```text
Socket.IO
```

Otherwise implement polling as a fallback.

---

# 19. Chat Security

Only these users can access a swap conversation:

```text
swap.requester
swap.receiver
```

A user must not be able to access another user's chat simply by changing:

```text
/chat/:swapId
```

on the URL.

Backend must verify authorization.

---

# 20. Swap Value Calculator

Create a reusable value estimation system.

The estimated value should be based on:

* Brand
* Category
* Condition
* Optional age/newness factor

Example base categories:

```text
T-Shirt: ₹300
Shirt: ₹500
Jeans: ₹800
Jacket: ₹1200
Hoodie: ₹900
Dress: ₹1000
Shoes: ₹1200
```

Brand multiplier example:

```text
Generic: 0.8
Mid-range: 1.0
Premium: 1.3
Luxury: 1.8
```

Condition multiplier:

```text
New: 1.0
Like New: 0.9
Good: 0.7
Fair: 0.5
```

Example:

```text
Base value = ₹800
Brand multiplier = 1.3
Condition multiplier = 0.9

Estimated value =
800 × 1.3 × 0.9
= ₹936
```

Round to a reasonable value.

Important:

This is only an estimated swap value.

Display:

> Estimated value — actual swap value may vary based on negotiation and item demand.

Do not present the estimate as the actual market price.

---

# 21. Swap Fairness Calculation

When comparing two items:

```text
difference =
abs(offeredValue - requestedValue)
```

Calculate percentage difference:

```text
differencePercentage =
difference / max(offeredValue, requestedValue) × 100
```

Suggested labels:

```text
0–10%:
Excellent Match

10–20%:
Good Match

20–35%:
Moderate Difference

35%+:
Large Difference
```

This should be a recommendation only.

Users can still accept any swap.

---

# 22. Location-Based Matching

Users should be able to specify:

* City
* Area/locality

Do not expose exact residential addresses publicly.

Use location for matching.

Example:

```text
Pune
Mumbai
Surat
Ahmedabad
Delhi
Bangalore
```

Listing filter:

```text
Nearby
Same city
Same area
```

Display approximate location only.

Example:

```text
Pune, Maharashtra
```

Do not display:

```text
House number
Apartment number
Exact GPS coordinates
```

unless explicitly required for a private exchange process.

---

# 23. Location Matching Logic

Give higher priority to listings:

1. Same area
2. Same city
3. Same state
4. Other locations

Example score:

```text
Same area: +50
Same city: +30
Same state: +15
Other state: +5
```

Combine this with value compatibility.

Recommended swap score:

```text
swapScore =
valueCompatibilityScore
+
locationScore
+
categoryCompatibilityScore
```

This score should only be used to rank suggestions.

---

# 24. Search System

Search should support:

```text
GET /api/listings?search=jeans
```

Possible query parameters:

```text
category
size
brand
condition
city
minValue
maxValue
sort
page
limit
```

Example:

```text
/api/listings?
search=jeans
&category=Jeans
&size=M
&city=Pune
&minValue=500
&maxValue=2000
```

Use MongoDB indexes where useful.

Do not retrieve the entire database and filter everything in the frontend.

Filtering should primarily happen on the backend.

---

# 25. Database Models

Create at minimum:

```text
User
Listing
Swap
Message
Notification
Report
```

---

# 26. User Model

Recommended fields:

```text
User
├── name
├── email
├── password
├── profileImage
├── bio
├── city
├── state
├── role
├── isActive
├── successfulSwaps
├── createdAt
└── updatedAt
```

Role:

```text
USER
ADMIN
```

Email must be unique.

Password must be hashed.

---

# 27. Listing Model

Recommended:

```text
Listing
├── owner
├── title
├── description
├── category
├── brand
├── size
├── condition
├── images
├── estimatedValue
├── city
├── state
├── status
├── createdAt
└── updatedAt
```

Status:

```text
AVAILABLE
PENDING_SWAP
SWAPPED
REMOVED
```

---

# 28. Message Model

Recommended:

```text
Message
├── swap
├── sender
├── receiver
├── message
├── read
├── createdAt
└── updatedAt
```

---

# 29. Notification Model

Recommended:

```text
Notification
├── user
├── type
├── title
├── message
├── relatedSwap
├── relatedListing
├── isRead
└── createdAt
```

Notification types:

```text
SWAP_REQUEST
SWAP_ACCEPTED
SWAP_REJECTED
NEW_MESSAGE
SWAP_COMPLETED
LISTING_REMOVED
```

---

# 30. Report Model

Recommended:

```text
Report
├── reporter
├── reportedUser
├── listing
├── reason
├── description
├── status
├── adminNote
├── createdAt
└── updatedAt
```

Status:

```text
OPEN
UNDER_REVIEW
RESOLVED
REJECTED
```

---

# 31. Authentication APIs

Create APIs similar to:

```text
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
```

Registration:

```text
POST /api/auth/register
```

Login:

```text
POST /api/auth/login
```

Current user:

```text
GET /api/auth/me
```

Logout:

```text
POST /api/auth/logout
```

---

# 32. Listing APIs

```text
GET    /api/listings
GET    /api/listings/:id
POST   /api/listings
PUT    /api/listings/:id
DELETE /api/listings/:id
```

Authorization:

* POST requires login
* PUT requires owner/admin
* DELETE requires owner/admin

---

# 33. Swap APIs

Implement:

```text
POST   /api/swaps
GET    /api/swaps
GET    /api/swaps/:id
PATCH  /api/swaps/:id/accept
PATCH  /api/swaps/:id/reject
PATCH  /api/swaps/:id/cancel
PATCH  /api/swaps/:id/complete
```

Add validation for every transition.

For example:

A rejected swap cannot become accepted.

A completed swap cannot become pending.

---

# 34. Chat APIs

```text
GET  /api/swaps/:swapId/messages
POST /api/swaps/:swapId/messages
```

If using Socket.IO:

```text
joinSwapRoom
sendMessage
receiveMessage
typing
```

Do not expose conversations without authorization.

---

# 35. User APIs

```text
GET   /api/users/:id
PUT   /api/users/profile
GET   /api/users/me/listings
GET   /api/users/me/swaps
```

---

# 36. Notification APIs

```text
GET   /api/notifications
PATCH /api/notifications/:id/read
PATCH /api/notifications/read-all
```

---

# 37. Admin APIs

Protect all admin APIs.

Examples:

```text
GET    /api/admin/dashboard
GET    /api/admin/users
PATCH  /api/admin/users/:id/suspend
PATCH  /api/admin/users/:id/activate
GET    /api/admin/listings
DELETE /api/admin/listings/:id
GET    /api/admin/swaps
GET    /api/admin/reports
PATCH  /api/admin/reports/:id
```

---

# 38. Admin Dashboard

Route:

```text
/admin
```

Dashboard statistics:

```text
Total Users
Active Users
Total Listings
Available Listings
Total Swap Requests
Successful Swaps
Pending Reports
```

Display charts where useful.

Example:

* Listings over time
* Successful swaps
* User growth
* Categories exchanged

---

# 39. Admin User Management

Admin should be able to:

* Search users
* View user details
* Suspend user
* Reactivate user
* View user listings
* View swap history

Do not permanently delete data without a strong reason.

Prefer soft deletion/deactivation.

---

# 40. Admin Listing Management

Admin can:

* Search listings
* View listing
* Remove inappropriate listing
* Restore listing if appropriate

When removed, record a reason.

---

# 41. Admin Dispute Management

Users should be able to report:

* Fraudulent listing
* Misleading description
* Inappropriate content
* User misconduct
* Swap dispute

Admin can:

```text
Open
Review
Resolve
Reject
```

---

# 42. Validation

Frontend validation is required for UX.

Backend validation is mandatory for security.

Never trust frontend validation.

Validate:

* Email
* Password
* Names
* Listing title
* Description
* Category
* Size
* Condition
* Values
* Images
* IDs
* Swap status transitions

Reject malformed requests.

---

# 43. Security Requirements

Implement:

### Password Security

Use bcrypt/bcryptjs.

Never store:

```text
password: "mypassword123"
```

Store only the password hash.

### Authentication

Use secure JWT handling.

Prefer HTTP-only cookies.

### Authorization

Every protected endpoint must verify:

```text
authenticated user
+
correct ownership/role
```

### Rate Limiting

Add rate limiting for sensitive endpoints such as:

```text
login
register
password-related endpoints
swap creation
messages
```

### CORS

Configure CORS properly for production.

Do not use:

```text
Access-Control-Allow-Origin: *
```

with credential-based authentication.

### Helmet

Use Helmet for HTTP security headers.

### Input Sanitization

Protect against:

* XSS
* NoSQL injection
* malformed input

### File Upload Security

Validate:

* MIME type
* File size
* File extension

Do not trust the filename supplied by the client.

---

# 44. Environment Variables

Use `.env`.

Example backend:

```env
PORT=5000
MONGODB_URI=
JWT_SECRET=
CLIENT_URL=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Never commit `.env`.

Create:

```text
.env.example
```

with variable names but no secrets.

---

# 45. Error Handling

Backend should have centralized error handling.

Return consistent responses.

Example success:

```json
{
  "success": true,
  "message": "Listing created successfully",
  "data": {}
}
```

Example error:

```json
{
  "success": false,
  "message": "Listing not found"
}
```

Do not expose stack traces in production.

---

# 46. Loading States

Every asynchronous frontend operation must have a loading state.

Examples:

* Login
* Registration
* Listings
* Listing creation
* Swap request
* Accept/reject
* Chat message
* Profile update

Do not leave the UI apparently frozen.

---

# 47. Empty States

Create useful empty states.

Examples:

```text
No listings found.

Try changing your filters.
```

Dashboard:

```text
You don't have any active listings yet.

Create your first listing.
```

Swap:

```text
No swap requests yet.
```

---

# 48. Error States

Display user-friendly errors.

Examples:

```text
Unable to load listings.
Please try again.
```

Do not display raw backend errors or technical stack traces to users.

---

# 49. Responsive Design

The application must work on:

* Desktop
* Laptop
* Tablet
* Mobile

Breakpoints should be handled using Tailwind.

Do not design only for desktop.

Test at approximately:

```text
375px
768px
1024px
1440px
```

---

# 50. Realistic Clothing Data

Do NOT use meaningless placeholder data such as:

```text
Item 1
Item 2
Test Shirt
ABC Product
```

Use realistic examples.

Example:

```text
Levi's 511 Slim Fit Jeans
Size: 32
Condition: Like New
Estimated Value: ₹1,500
Location: Pune, Maharashtra
```

Other examples:

```text
Uniqlo Cotton Oversized T-Shirt
Nike Sports Hoodie
Zara Denim Jacket
H&M Floral Dress
Adidas Running Shoes
Levi's Trucker Jacket
```

Use realistic descriptions.

Images should also represent actual clothing.

Use legally usable image sources or generated/demo assets appropriate for the project.

---

# 51. Seed Data

Create a database seed script.

Example:

```text
npm run seed
```

The seed should create:

### Users

At least:

```text
1 admin
5–10 normal users
```

### Listings

At least:

```text
20–30 realistic listings
```

### Optional

Create a few sample swap requests and messages for development/testing.

Do not expose test passwords publicly in production documentation.

---

# 52. Swap Matching

Create a service such as:

```text
swapMatchingService.js
```

It should calculate compatible listings based on:

* Value similarity
* Category
* Condition
* Location

Example:

```text
User has:
Nike Hoodie
₹1,200

Recommended:
Adidas Hoodie
₹1,250
Pune
Good condition
```

---

# 53. Listing Availability Rules

When listing is:

```text
AVAILABLE
```

it can receive swap requests.

When:

```text
SWAPPED
```

it cannot receive new requests.

When:

```text
REMOVED
```

it cannot appear in normal listings.

When:

```text
PENDING_SWAP
```

decide whether multiple requests are allowed.

Preferred implementation:

Allow multiple pending requests until one is accepted, but once a swap is accepted, automatically invalidate other active requests.

This must be handled atomically on the backend as much as possible.

---

# 54. Important Swap Business Rules

Implement these rules carefully.

## Rule 1

User cannot swap with themselves.

## Rule 2

User cannot offer someone else's item.

## Rule 3

Only available listings can be offered.

## Rule 4

Only available target listings can receive requests.

## Rule 5

A user cannot create duplicate active requests for the same pair of listings.

## Rule 6

Only requester and receiver can view a swap.

## Rule 7

Only authorized users can accept/reject/cancel.

## Rule 8

Only accepted swaps can become completed.

## Rule 9

Once completed:

```text
offeredItem.status = SWAPPED
requestedItem.status = SWAPPED
```

## Rule 10

After completion, no new swap request can be created for those listings.

---

# 55. Notifications

Generate notifications for important events.

Examples:

### New request

```text
You received a new swap request for your Nike Hoodie.
```

### Accepted

```text
Your swap request has been accepted.
```

### Rejected

```text
Your swap request was rejected.
```

### New message

```text
You have a new message about your swap.
```

### Completed

```text
Your clothing swap has been completed.
```

---

# 56. Exchange Method

When a swap is accepted, users should select:

```text
LOCAL_EXCHANGE
SHIPPING
```

For local exchange:

* City
* Optional meeting area

For shipping:

* Shipping status
* Tracking information if available

Do NOT implement actual courier/payment integration in Phase 1.

Use a basic status system.

---

# 57. Shipping Status

Optional fields:

```text
NOT_STARTED
ITEM_A_SHIPPED
ITEM_B_SHIPPED
BOTH_SHIPPED
DELIVERED
```

Users can update relevant status.

---

# 58. No Online Payment

Do NOT implement:

* Stripe
* Razorpay
* PayPal
* Any purchase checkout

The core platform is based on clothing exchange.

Shipping costs can be discussed between users.

---

# 59. No AI Recommendations in Phase 1

Do not implement AI-powered recommendations.

The matching system should be deterministic and explainable.

Future AI recommendations can be added later.

---

# 60. API Folder Structure

Use something similar to:

```text
server/
├── controllers/
│   ├── authController.js
│   ├── listingController.js
│   ├── swapController.js
│   ├── messageController.js
│   ├── userController.js
│   ├── notificationController.js
│   └── adminController.js
│
├── models/
│   ├── User.js
│   ├── Listing.js
│   ├── Swap.js
│   ├── Message.js
│   ├── Notification.js
│   └── Report.js
│
├── routes/
│   ├── authRoutes.js
│   ├── listingRoutes.js
│   ├── swapRoutes.js
│   ├── messageRoutes.js
│   ├── userRoutes.js
│   ├── notificationRoutes.js
│   └── adminRoutes.js
│
├── middleware/
│   ├── authMiddleware.js
│   ├── adminMiddleware.js
│   ├── errorMiddleware.js
│   └── uploadMiddleware.js
│
├── services/
│   ├── swapMatchingService.js
│   ├── valueCalculator.js
│   └── notificationService.js
│
└── validators/
    ├── authValidator.js
    ├── listingValidator.js
    └── swapValidator.js
```

---

# 61. Frontend Folder Structure

Recommended:

```text
client/src/

├── components/
│   ├── Navbar.jsx
│   ├── Footer.jsx
│   ├── ListingCard.jsx
│   ├── ListingGrid.jsx
│   ├── FilterPanel.jsx
│   ├── SearchBar.jsx
│   ├── SwapCard.jsx
│   ├── MessageBubble.jsx
│   ├── NotificationBell.jsx
│   ├── ProtectedRoute.jsx
│   └── AdminRoute.jsx
│
├── pages/
│   ├── Home.jsx
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── Listings.jsx
│   ├── ListingDetails.jsx
│   ├── CreateListing.jsx
│   ├── EditListing.jsx
│   ├── Dashboard.jsx
│   ├── Profile.jsx
│   ├── SwapDetails.jsx
│   ├── Chat.jsx
│   └── admin/
│       ├── AdminDashboard.jsx
│       ├── AdminUsers.jsx
│       ├── AdminListings.jsx
│       └── AdminReports.jsx
│
├── services/
│   ├── api.js
│   ├── authService.js
│   ├── listingService.js
│   ├── swapService.js
│   └── messageService.js
│
├── context/
│   └── AuthContext.jsx
│
└── utils/
    ├── formatDate.js
    └── formatCurrency.js
```

---

# 62. Currency

Use Indian Rupees.

Display:

```text
₹1,200
```

Do not use:

```text
$1200
```

The application is primarily targeted at the Indian context.

---

# 63. Date and Time

Store timestamps in UTC on the backend/database.

Convert to local time in the frontend.

Use readable formats such as:

```text
5 Oct 2026
```

or:

```text
Today, 8:42 PM
```

---

# 64. Accessibility

Implement:

* Semantic HTML
* Proper labels
* Keyboard navigation
* Alt text for images
* Visible focus states
* Accessible buttons
* Sufficient contrast

Do not rely only on color to communicate state.

For example:

Do not show only:

```text
Green = Accepted
Red = Rejected
```

Also display text.

---

# 65. Performance

Optimize:

* Images
* API calls
* Database queries
* Pagination
* React rendering

Use lazy loading where useful.

Do not load all listings at once.

Use indexes for common MongoDB queries.

---

# 66. SEO Basics

For public pages:

* Meaningful page titles
* Meta descriptions
* Semantic headings

Example:

```text
Clothing Swap Marketplace | Give Clothes a Second Life
```

---

# 67. Logging

Use server-side logging.

Log:

* Errors
* Important server events
* Authentication failures where appropriate
* Database errors

Never log:

* Passwords
* JWT secrets
* Sensitive personal information

---

# 68. Testing Requirements

The application must be tested before final deployment.

Test at minimum:

## Authentication

* Register
* Duplicate email
* Login
* Wrong password
* Logout
* Protected route

## Listings

* Create listing
* Edit listing
* Delete listing
* View listing
* Search
* Filter
* Pagination

## Swaps

* Send request
* Receive request
* Accept
* Reject
* Cancel
* Complete
* Duplicate request prevention
* Self-swap prevention

## Chat

* Send message
* Receive message
* Unauthorized chat access prevention

## Admin

* Admin login
* User access restriction
* Listing removal
* User suspension
* Report management

---

# 69. API Testing

Use an API testing tool such as:

* Postman
* Thunder Client

Test every important endpoint.

Do not rely only on frontend testing.

---

# 70. Frontend Testing

Test:

* Loading states
* Empty states
* Error states
* Responsive layout
* Navigation
* Authentication redirects
* Form validation
* Modal behavior
* Swap workflow

---

# 71. Manual End-to-End Test

Create two users:

```text
User A
User B
```

User A:

```text
Create listing
```

User B:

```text
Browse listing
Select listing
Choose own listing
Send swap request
```

User A:

```text
Receive notification
Open swap
Open chat
Send message
Accept swap
```

Both:

```text
Complete exchange
```

Verify:

```text
Both listings become SWAPPED
Swap history is updated
Notification is created
Listing no longer appears as available
```

This workflow must work end-to-end before deployment.

---

# 72. Git Strategy

Use Git from the beginning.

Suggested commits:

```text
chore: initialize project
feat: add backend server
feat: add database models
feat: implement authentication
feat: implement clothing listings
feat: add listing search and filters
feat: implement swap requests
feat: implement negotiation chat
feat: add swap value calculator
feat: add location matching
feat: add notifications
feat: implement admin dashboard
test: add API tests
fix: resolve swap lifecycle issues
chore: prepare production deployment
```

Do not make one giant commit containing the entire application.

---

# 73. Documentation

Create a complete README.md containing:

## Project Overview

Explain the problem and solution.

## Features

List all major features.

## Tech Stack

List technologies.

## Architecture

Explain frontend/backend/database.

## Installation

Example:

```bash
git clone <repository>
cd clothing-swap-marketplace
```

Frontend:

```bash
cd client
npm install
npm run dev
```

Backend:

```bash
cd server
npm install
npm run dev
```

## Environment Variables

Explain `.env.example`.

## API Overview

Document important API routes.

## Database

Explain major models.

## Authentication

Explain JWT/authentication strategy.

## Deployment

Explain frontend/backend/database deployment.

---

# 74. PRD Requirements

Create a separate:

```text
PRD.md
```

Include:

1. Product overview
2. Problem statement
3. Target users
4. Goals
5. Non-goals
6. User personas
7. User journeys
8. Functional requirements
9. Non-functional requirements
10. Feature specifications
11. Business rules
12. Database requirements
13. API requirements
14. Security requirements
15. KPIs
16. Future enhancements

---

# 75. KPI Dashboard

Track:

```text
Total users
Active users
Total listings
Available listings
Swap requests
Successful swaps
Swap conversion rate
Average time to swap
```

Swap conversion:

```text
successful swaps / total swap requests × 100
```

---

# 76. Project KPIs

The final system should make it possible to calculate:

### Number of listings

```text
COUNT(listings)
```

### Successful swaps

```text
COUNT(swaps WHERE status = COMPLETED)
```

### Active users

Users active within a defined period.

### Swap conversion rate

```text
completed swaps / total swap requests × 100
```

---

# 77. Phase 1 Implementation Plan

DO NOT attempt to implement the entire application in one uncontrolled step.

Build incrementally.

---

## Phase 1 — Project Setup

Tasks:

* Create Git repository
* Create frontend
* Create backend
* Configure environment variables
* Configure Tailwind
* Configure Express
* Configure MongoDB
* Add basic folder structure
* Add error handling
* Add README

Test:

```text
Frontend starts
Backend starts
MongoDB connects
```

---

## Phase 2 — Authentication

Implement:

* User model
* Register
* Login
* Logout
* Current-user endpoint
* Password hashing
* JWT
* Protected routes
* Admin role

Test authentication completely before continuing.

---

## Phase 3 — Clothing Listings

Implement:

* Listing model
* Create listing
* Image upload
* Edit
* Delete
* Details
* Listing cards
* Listing page

Test CRUD.

---

## Phase 4 — Search and Filters

Implement:

* Search
* Category filter
* Size filter
* Brand filter
* Condition filter
* Location filter
* Value filter
* Sorting
* Pagination

Test backend filtering.

---

## Phase 5 — User Dashboard

Implement:

* My listings
* Incoming requests
* Sent requests
* Swap history
* Statistics
* Profile

---

## Phase 6 — Swap Requests

Implement:

* Proposal creation
* Offered item selection
* Request status
* Accept
* Reject
* Cancel
* Complete

Test all state transitions.

---

## Phase 7 — Negotiation Chat

Implement:

* Chat UI
* Message model
* Message APIs
* Socket.IO if possible
* Authorization
* Notifications

Test real conversations between two users.

---

## Phase 8 — Value Calculator

Implement:

* Category base values
* Brand multiplier
* Condition multiplier
* Fairness comparison
* Suggested swaps

---

## Phase 9 — Location Matching

Implement:

* City/state
* Nearby filter
* Location score
* Recommended listings

Do not expose exact addresses.

---

## Phase 10 — Notifications

Implement:

* New swap request
* Accepted
* Rejected
* New message
* Completed swap

---

## Phase 11 — Admin Panel

Implement:

* Admin dashboard
* Users
* Listings
* Swaps
* Reports
* Suspend users
* Remove listings
* Analytics

---

## Phase 12 — UI Polish

Improve:

* Responsive layout
* Loading states
* Empty states
* Error states
* Animations
* Accessibility
* Typography
* Images
* Navigation

---

## Phase 13 — Testing

Perform:

* Unit testing where useful
* API testing
* Manual testing
* End-to-end workflow
* Security testing
* Responsive testing

Fix all critical issues.

---

## Phase 14 — Deployment

Deploy:

```text
MongoDB Atlas
       ↓
Backend → Render
       ↓
Frontend → Vercel
```

Configure:

* Environment variables
* CORS
* Production URLs
* Cloudinary
* Database connection
* Secure cookies/JWT
* Production error handling

---

# 78. Deployment Requirements

The final project must have a working live URL.

Example:

```text
Frontend:
https://clothing-swap-marketplace.vercel.app

Backend:
https://clothing-swap-api.onrender.com
```

Do not use these exact URLs unless they are actually available.

The final deployed application must:

* Load successfully
* Allow registration
* Allow login
* Allow listing creation
* Allow browsing
* Allow swap requests
* Allow negotiation
* Allow admin access
* Work on mobile

---

# 79. Production Checklist

Before final submission verify:

```text
[ ] Registration works
[ ] Login works
[ ] Logout works
[ ] Passwords are hashed
[ ] Protected routes work
[ ] Admin authorization works
[ ] Listing creation works
[ ] Image upload works
[ ] Listing editing works
[ ] Listing deletion works
[ ] Search works
[ ] Filters work
[ ] Pagination works
[ ] Item details work
[ ] Swap requests work
[ ] Duplicate requests are prevented
[ ] Self-swaps are prevented
[ ] Accept works
[ ] Reject works
[ ] Cancel works
[ ] Complete works
[ ] Chat works
[ ] Chat authorization works
[ ] Notifications work
[ ] Value calculator works
[ ] Location matching works
[ ] Dashboard works
[ ] Swap history works
[ ] Admin dashboard works
[ ] Reports work
[ ] User suspension works
[ ] Listing moderation works
[ ] Responsive design works
[ ] Error states work
[ ] Loading states work
[ ] Empty states work
[ ] Database indexes are configured
[ ] Environment secrets are protected
[ ] No .env committed
[ ] Production CORS configured
[ ] Security middleware configured
[ ] API tested
[ ] End-to-end flow tested
[ ] Frontend deployed
[ ] Backend deployed
[ ] Database deployed
[ ] README completed
[ ] PRD completed
```

---

# 80. Important Development Rules for Antigravity

Follow these rules throughout development.

## Rule 1 — Do not build fake functionality

Every button that claims to perform an action must actually perform the action.

## Rule 2 — Backend is authoritative

Never trust frontend data for:

* User identity
* Ownership
* Prices
* Swap permissions
* Roles
* Status transitions

## Rule 3 — Validate everything

Validate on both frontend and backend.

## Rule 4 — Protect every API

Any API involving user-specific data must verify authorization.

## Rule 5 — Keep code modular

Avoid huge files.

If a file becomes excessively large, refactor it.

## Rule 6 — Reuse components

Do not duplicate UI unnecessarily.

## Rule 7 — Use meaningful names

Prefer:

```text
createSwapRequest()
calculateSwapValue()
getAvailableListings()
```

instead of:

```text
doThing()
processData()
handleStuff()
```

## Rule 8 — Do not over-engineer

Use simple solutions where possible.

The project should be understandable by a student/developer reviewing the source code.

## Rule 9 — Explain important decisions

When implementing complex functionality, add concise comments explaining why.

Do not comment every obvious line.

## Rule 10 — Test after each major feature

Do not wait until the end to discover that the core architecture is broken.

---

# 81. Antigravity Execution Protocol

Follow this exact development process.

### Step 1

Inspect the existing project directory.

Do not overwrite existing work without checking it first.

### Step 2

Create a development checklist based on this document.

### Step 3

Implement only Phase 1.

### Step 4

Run the application.

Fix all startup errors.

### Step 5

Implement Phase 2.

### Step 6

Test Phase 2 completely.

### Step 7

Continue phase by phase.

After each phase:

1. Run the application.
2. Check console errors.
3. Check backend errors.
4. Test relevant API endpoints.
5. Test the UI.
6. Fix problems.
7. Only then continue.

---

# 82. Do Not Skip Core Functionality

The following features are mandatory:

```text
Authentication
Listings
Search
Filters
Item details
Swap requests
Negotiation
Chat
Swap value calculation
Location matching
Dashboard
Admin panel
Notifications
```

If time becomes limited, prioritize functionality over decorative UI.

---

# 83. Priority Order

If implementation must be prioritized:

### Priority 1

Authentication

### Priority 2

Listings

### Priority 3

Swap requests

### Priority 4

Chat/negotiation

### Priority 5

Dashboard

### Priority 6

Admin panel

### Priority 7

Value calculator

### Priority 8

Location matching

### Priority 9

Notifications

### Priority 10

UI polish

---

# 84. Definition of Done

The project is NOT considered complete merely because the pages exist.

The project is complete only when:

```text
A new user can register.

The user can log in.

The user can create a clothing listing.

Another user can discover that listing.

The second user can select one of their own clothes.

The second user can propose a swap.

The first user receives the request.

Both users can negotiate.

The first user can accept the swap.

The swap status changes correctly.

The listings become unavailable after completion.

The swap appears in both users' history.

Notifications are generated.

An admin can monitor the platform.

The application is deployed and accessible through a live URL.
```

---

# 85. Final Deliverables

The final repository should contain:

```text
Frontend
Backend
Database models
Authentication
API implementation
Responsive UI
Admin dashboard
Tests
Seed data
README.md
PRD.md
PROJECT_INSTRUCTIONS.md
.env.example
```

Final submission should provide:

```text
GitHub Repository
Live Frontend URL
Live Backend URL
README
PRD
Admin demo credentials
Test user credentials
```

Never expose real production secrets.

---

# 86. Final Instruction

Build this project as a **real full-stack clothing exchange marketplace**, not as a simple college CRUD application.

The most important part is the complete working flow:

```text
REGISTER
   ↓
LOGIN
   ↓
CREATE CLOTHING LISTING
   ↓
BROWSE LISTINGS
   ↓
VIEW ITEM
   ↓
PROPOSE SWAP
   ↓
RECEIVER GETS REQUEST
   ↓
NEGOTIATION CHAT
   ↓
ACCEPT / REJECT
   ↓
SWAP ACCEPTED
   ↓
EXCHANGE / SHIPPING
   ↓
COMPLETE SWAP
   ↓
SWAP HISTORY
```

Keep the architecture clean, secure, modular, responsive, and understandable.

Do not mark a feature as complete until it has been tested.

Do not silently skip requirements.

If a requirement conflicts with another requirement, choose the simplest secure implementation and document the decision in `README.md`.

At the end, perform a complete end-to-end test using at least two normal users and one admin account before declaring the project finished.

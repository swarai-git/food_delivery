# 🍔 Smart Food Recommendation & Delivery Platform

> A production-style full-stack food ordering backend inspired by Zomato & Swiggy.
> Built with **Node.js · Express · Prisma · MariaDB · JWT** using a clean modular monolith architecture.

---

## 📋 Table of Contents

- [Project Overview](#-project-overview)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Folder Structure](#-folder-structure)
- [Database Schema](#-database-schema)
- [API Reference](#-api-reference)
- [Authentication Flow](#-authentication-flow)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Available Scripts](#-available-scripts)
- [Module Breakdown](#-module-breakdown)
- [Error Handling](#-error-handling)
- [Validation](#-validation)
- [Security Features](#-security-features)
- [Phase Roadmap](#-phase-roadmap)
- [Coding Conventions](#-coding-conventions)
- [Resume Highlights](#-resume-highlights)

---

## 🌟 Project Overview

This platform simulates the backend workflow of a modern food delivery ecosystem. It goes beyond basic CRUD to implement real-world patterns including:

- **JWT refresh token rotation** with HttpOnly cookie storage and reuse detection
- **Atomic order placement** using Prisma transactions (cart validation → order creation → cart clear in one DB transaction)
- **Price snapshotting** on order items so historical orders are never affected by menu price changes
- **Single-restaurant cart enforcement** matching the UX of Swiggy/Zomato
- **Soft deletes** on menu items to preserve order history integrity
- **Role-based access control** with composable middleware
- **Centralized error handling** with environment-aware responses

### Phase 1 Scope (Complete)

| Feature | Status |
|---|---|
| User Authentication (Register / Login / Refresh / Logout) | ✅ |
| Role-based Authorization (Customer, Owner, Admin) | ✅ |
| Restaurant Management (Create / List / Update / Toggle Status) | ✅ |
| Menu Management (Add / Update / Soft Delete / Group by Category) | ✅ |
| Cart System (Add / Update / Clear / Single-restaurant enforcement) | ✅ |
| User Profile (View / Update / Change Password / Deactivate Account) | ✅ |
| Address Management (Add / List / Update / Delete / Set Default) | ✅ |
| Admin — Restaurant Approval / Rejection | ✅ |
| Admin — User Management (List / View / Activate / Deactivate) | ✅ |
| Admin — All Orders with Filters (Status / Restaurant / Date Range) | ✅ |
| Admin — Platform Stats (Users / Revenue / Orders / Top Restaurants) | ✅ |
| Order Placement (Atomic transaction with cart validation) | ✅ |
| Order History & Detail | ✅ |
| Order Cancellation & Status Updates | ✅ |

---

## 🛠 Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Runtime | Node.js 18+ | Non-blocking I/O, huge ecosystem |
| Framework | Express.js | Minimal, flexible, industry standard |
| Database | MariaDB | Relational integrity, MySQL compatible |
| ORM | Prisma | Type-safe queries, great migrations |
| Auth | JWT (access + refresh) | Stateless, scalable, secure |
| Validation | express-validator | Integrates directly into middleware chain |
| Security | Helmet, CORS, bcryptjs | Industry standard hardening |
| Logging | Morgan | HTTP request logging |
| Dev | Nodemon | Hot reload in development |

---

## 🏗 Architecture

This project uses a **Modular Monolith** pattern — domain-driven modules within a single deployable unit.

```
HTTP Request
     │
     ▼
Rate Limiter → CORS → Helmet → Morgan (logging)
     │
     ▼
Express Router (/api/v1)
     │
     ▼
Validators (express-validator rules)
     │
     ▼
validate middleware (short-circuits on error → 422)
     │
     ▼
authenticate middleware (JWT verification → req.user)
     │
     ▼
authorize middleware (role check → 403 if denied)
     │
     ▼
Controller (extracts from req → calls service → sends response)
     │
     ▼
Service (business logic → Prisma queries → throws AppError)
     │
     ▼
Prisma ORM → MariaDB
     │
  (errors)
     ▼
asyncHandler → next(error)
     │
     ▼
errorHandler middleware (maps errors → JSON response)
```

### Why Modular Monolith over Microservices?

- Simpler to develop, test, and deploy at this scale
- No network overhead between services
- Easy to refactor into microservices later by extracting modules
- Shared DB transactions work seamlessly (critical for order placement)

---

## 📁 Folder Structure

```
food-platform/
├── README.md
├── ARCHITECTURE.md               ← Full architecture reference
│
└── backend/
    ├── prisma/
    │   └── schema.prisma         ← Database models + relations
    │
    ├── src/
    │   ├── server.js             ← Entry point: starts server, graceful shutdown
    │   ├── app.js                ← Express config: middleware stack, route mounting
    │   │
    │   ├── config/
    │   │   ├── database.js       ← Prisma client singleton
    │   │   └── constants.js      ← HTTP status codes, enums, pagination config
    │   │
    │   ├── middleware/
    │   │   ├── auth.js           ← authenticate() + authorize() middleware
    │   │   ├── errorHandler.js   ← Global error handler
    │   │   ├── notFound.js       ← 404 JSON handler
    │   │   └── validate.js       ← express-validator result interceptor
    │   │
    │   ├── utils/
    │   │   ├── AppError.js       ← Custom error class with statusCode
    │   │   ├── apiResponse.js    ← sendSuccess() + sendError() helpers
    │   │   ├── asyncHandler.js   ← Wraps async controllers, auto-forwards errors
    │   │   └── jwt.js            ← Token generation, verification, cookie helpers
    │   │
    │   ├── validators/
    │   │   ├── auth.validators.js
    │   │   └── restaurant.validators.js
    │   │
    │   ├── routes/
    │   │   └── index.js          ← Central router: mounts all module routes
    │   │
    │   └── modules/              ← Domain-driven module separation
    │       ├── auth/
    │       │   ├── auth.service.js
    │       │   ├── auth.controller.js
    │       │   └── auth.routes.js
    │       ├── restaurants/
    │       │   ├── restaurant.service.js
    │       │   ├── restaurant.controller.js
    │       │   └── restaurant.routes.js
    │       ├── menus/
    │       │   ├── menu.service.js
    │       │   ├── menu.controller.js
    │       │   └── menu.routes.js
    │       ├── cart/
    │       │   ├── cart.service.js
    │       │   ├── cart.controller.js
    │       │   └── cart.routes.js
    │       └── orders/
    │           ├── order.service.js
    │           ├── order.controller.js
    │           └── order.routes.js
    │
    ├── .env.example              ← Environment variable template
    ├── .gitignore
    └── package.json
```

> **Rule:** Every module has exactly 3 files — `service` (logic) + `controller` (HTTP) + `routes` (paths). Nothing more.

---

## 🗄 Database Schema

### Entity Relationship Overview

```
User (1) ──────────── (many) Order
User (1) ──────────── (1)    Cart
User (1) ──────────── (many) Address
User (1) ──────────── (many) Restaurant  [as owner]
User (1) ──────────── (many) Review

Restaurant (1) ─────── (many) MenuItem
Restaurant (1) ─────── (many) Order
Restaurant (1) ─────── (many) Review

Cart (1) ───────────── (many) CartItem
CartItem (many) ──────── (1) MenuItem

Order (1) ──────────── (many) OrderItem
Order (1) ──────────── (1)   Payment
Order (1) ──────────── (1)   Review
OrderItem (many) ────── (1) MenuItem
```

### Models

| Model | Key Fields | Notes |
|---|---|---|
| `User` | id, email, passwordHash, role, refreshToken | Hashed refresh token for rotation |
| `Address` | userId, line1, city, pincode, isDefault | Multiple addresses per user |
| `Restaurant` | ownerId, name, isApproved, isOpen, rating | Admin must approve before listing |
| `MenuItem` | restaurantId, price, category, isAvailable | Soft delete via `isAvailable` |
| `Cart` | userId, restaurantId | 1:1 with user, enforces single restaurant |
| `CartItem` | cartId, menuItemId, quantity, unitPrice | Price snapshot at add-to-cart time |
| `Order` | userId, restaurantId, status, totalAmount | Full amount snapshot, delivery address copy |
| `OrderItem` | orderId, menuItemId, itemName, itemPrice | Name + price snapshot at order time |
| `Payment` | orderId, amount, idempotencyKey | idempotencyKey prevents duplicate charges |
| `Review` | userId, restaurantId, orderId | One review per order (enforced by @@unique) |

---

## 📡 API Reference

### Base URL
```
http://localhost:5000/api/v1
```

### Health Check
```
GET /health
```

---

### 🔐 Authentication  `/auth`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Create a new account |
| `POST` | `/auth/login` | Public | Login and receive tokens |
| `POST` | `/auth/refresh` | Cookie | Get new access token using refresh cookie |
| `POST` | `/auth/logout` | Bearer | Invalidate session |
| `GET` | `/auth/me` | Bearer | Get current authenticated user |

**Register Request**
```json
POST /api/v1/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass1",
  "phone": "9876543210",
  "role": "CUSTOMER"
}
```

**Register Response**
```json
{
  "success": true,
  "message": "Account created successfully.",
  "data": {
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "CUSTOMER"
    },
    "accessToken": "eyJhbGci..."
  }
}
```
> Refresh token is set as an **HttpOnly cookie** automatically. Not in the response body.

---

### 🍽 Restaurants  `/restaurants`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/restaurants` | Public | List approved restaurants (filter by city, cuisine) |
| `GET` | `/restaurants/:id` | Public | Get restaurant detail + full menu |
| `POST` | `/restaurants` | OWNER | Create a restaurant (pending admin approval) |
| `PATCH` | `/restaurants/:id` | OWNER | Update restaurant details |
| `PATCH` | `/restaurants/:id/toggle-status` | OWNER | Toggle open/closed |
| `GET` | `/restaurants/owner/my-restaurants` | OWNER | Get all owned restaurants |

**List Query Parameters**
```
GET /restaurants?city=Mumbai&cuisine=Indian&page=1&limit=10
```

---

### 🍕 Menu  `/restaurants/:restaurantId/menu`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/:restaurantId/menu` | Public | Get menu grouped by category |
| `POST` | `/:restaurantId/menu` | OWNER | Add menu item |
| `PATCH` | `/:restaurantId/menu/:menuItemId` | OWNER | Update menu item |
| `DELETE` | `/:restaurantId/menu/:menuItemId` | OWNER | Soft-delete menu item |

---

### 👤 Users  `/users`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/users/profile` | Bearer | Get own full profile with addresses |
| `PATCH` | `/users/profile` | Bearer | Update name or phone |
| `PATCH` | `/users/change-password` | Bearer | Change password (forces re-login on all devices) |
| `DELETE` | `/users/account` | Bearer | Deactivate own account (requires password) |
| `GET` | `/users/addresses` | Bearer | List all saved addresses |
| `POST` | `/users/addresses` | Bearer | Add new address |
| `PATCH` | `/users/addresses/:id` | Bearer | Update an address |
| `DELETE` | `/users/addresses/:id` | Bearer | Delete an address |
| `PATCH` | `/users/addresses/:id/set-default` | Bearer | Set as default delivery address |

**Add Address Request**
```json
POST /api/v1/users/addresses
{
  "label": "Home",
  "line1": "42 MG Road",
  "line2": "Near City Mall",
  "city": "Mumbai",
  "state": "Maharashtra",
  "pincode": "400001",
  "isDefault": true
}
```

> When a new address is set as default, all other addresses are unset atomically in a single transaction.

---

### 🛡 Admin  `/admin`

> All admin routes require `Authorization: Bearer <accessToken>` with role `ADMIN`.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/admin/stats` | Platform overview — users, revenue, orders, top restaurants |
| `GET` | `/admin/restaurants` | All restaurants with approval filter |
| `GET` | `/admin/restaurants/pending` | Restaurants awaiting approval (FIFO) |
| `PATCH` | `/admin/restaurants/:id/approval` | Approve or reject a restaurant |
| `GET` | `/admin/users` | All users with role / status / search filters |
| `GET` | `/admin/users/:id` | Full user profile with order count, owned restaurants |
| `PATCH` | `/admin/users/:id/toggle-status` | Activate or deactivate a user account |
| `GET` | `/admin/orders` | All orders with status / restaurant / date range filters |

**Approve Restaurant**
```json
PATCH /api/v1/admin/restaurants/:restaurantId/approval
{
  "action": "approve"
}
```

**Reject Restaurant**
```json
PATCH /api/v1/admin/restaurants/:restaurantId/approval
{
  "action": "reject",
  "reason": "Menu images are missing. Please resubmit."
}
```

**Platform Stats Response**
```json
{
  "stats": {
    "users": {
      "total": 1540,
      "active": 1490,
      "inactive": 50,
      "byRole": { "CUSTOMER": 1400, "RESTAURANT_OWNER": 130, "ADMIN": 10 }
    },
    "restaurants": { "total": 130, "approved": 118, "pending": 12 },
    "orders": {
      "total": 8200,
      "delivered": 7100,
      "cancelled": 400,
      "completionRate": "86.6%"
    },
    "revenue": {
      "total": 4250000,
      "averageOrderValue": 598.59
    },
    "recentOrders": [...],
    "topRestaurants": [...]
  }
}
```

**Filter Orders**
```
GET /api/v1/admin/orders?status=DELIVERED&from=2025-01-01&to=2025-03-31&page=1&limit=20
```

---

### 🛒 Cart  `/cart`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/cart` | Bearer | Get current cart with subtotal |
| `POST` | `/cart/items` | Bearer | Add item (enforces single restaurant) |
| `PATCH` | `/cart/items` | Bearer | Update quantity (0 = remove) |
| `DELETE` | `/cart` | Bearer | Clear entire cart |

**Add to Cart Request**
```json
POST /api/v1/cart/items
Authorization: Bearer <accessToken>
{
  "menuItemId": "uuid",
  "quantity": 2
}
```

> ⚠️ Adding items from a different restaurant than what's currently in the cart returns `409 Conflict`.

---

### 📦 Orders  `/orders`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/orders` | Bearer | Place order from current cart |
| `GET` | `/orders` | Bearer | Get order history (paginated) |
| `GET` | `/orders/:id` | Bearer | Get order detail |
| `PATCH` | `/orders/:id/cancel` | Bearer | Cancel order (PENDING or CONFIRMED only) |
| `PATCH` | `/orders/:id/status` | OWNER | Update order status |

**Place Order Request**
```json
POST /api/v1/orders
Authorization: Bearer <accessToken>
{
  "addressId": "uuid",
  "paymentMethod": "CASH_ON_DELIVERY",
  "specialInstructions": "Extra spicy please"
}
```

**Order Statuses**
```
PENDING → CONFIRMED → PREPARING → READY_FOR_PICKUP → OUT_FOR_DELIVERY → DELIVERED
                                                                       ↘ CANCELLED / REJECTED
```

---

## 🔒 Authentication Flow

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│   Client    │         │   Server    │         │  Database   │
└──────┬──────┘         └──────┬──────┘         └──────┬──────┘
       │                       │                        │
       │  POST /auth/login      │                        │
       │──────────────────────►│                        │
       │                       │  findUser + bcrypt      │
       │                       │───────────────────────►│
       │                       │◄───────────────────────│
       │                       │                        │
       │                       │  store hashed          │
       │                       │  refreshToken          │
       │                       │───────────────────────►│
       │                       │                        │
       │  accessToken (body)    │                        │
       │  refreshToken (cookie) │                        │
       │◄──────────────────────│                        │
       │                       │                        │
       │  GET /orders           │                        │
       │  Authorization: Bearer │                        │
       │──────────────────────►│                        │
       │                       │  verifyAccessToken      │
       │                       │  (no DB call needed)    │
       │  200 OK                │                        │
       │◄──────────────────────│                        │
       │                       │                        │
       │  [access token expires]│                        │
       │                       │                        │
       │  POST /auth/refresh    │                        │
       │  (cookie sent auto)    │                        │
       │──────────────────────►│                        │
       │                       │  verify + hash match   │
       │                       │───────────────────────►│
       │                       │  rotate token in DB    │
       │                       │───────────────────────►│
       │  new accessToken       │                        │
       │  new refreshToken      │                        │
       │◄──────────────────────│                        │
```

**Why two tokens?**
- **Access token** (15 min) — sent on every API call. Short-lived, expires fast if stolen.
- **Refresh token** (7 days) — stored in HttpOnly cookie. JS/XSS can't read it.
- Refresh tokens are **hashed** before storing in DB (same reason as passwords).
- On reuse of an old refresh token, **all sessions are invalidated** immediately.

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- MariaDB (or MySQL)
- npm

### Installation

```bash
# 1. Clone or download the project
cd food-platform/backend

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your database credentials and secrets
```

### Database Setup

```bash
# Create the database in MariaDB
mysql -u root -p
CREATE DATABASE food_platform_db;
EXIT;

# Push Prisma schema to database
npm run db:push

# (Optional) Open Prisma Studio to browse your data
npm run db:studio
```

### Generate JWT Secrets

```bash
# Run this in Node to generate secure secrets
node -e "require('crypto').randomBytes(64).toString('hex')"
# Run twice — one for JWT_ACCESS_SECRET, one for JWT_REFRESH_SECRET
```

### Run the Server

```bash
# Development (hot reload)
npm run dev

# Production
npm start
```

### Verify It's Working

```bash
curl http://localhost:5000/api/v1/health
```

Expected response:
```json
{
  "success": true,
  "message": "API is healthy",
  "timestamp": "2025-...",
  "version": "v1",
  "environment": "development"
}
```

---

## ⚙️ Environment Variables

Create a `.env` file from `.env.example`:

```env
# App
NODE_ENV=development
PORT=5000

# Database
DATABASE_URL="mysql://root:yourpassword@localhost:3306/food_platform_db"

# JWT
JWT_ACCESS_SECRET=<64-char-random-hex>
JWT_REFRESH_SECRET=<64-char-random-hex>
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Frontend (for CORS)
FRONTEND_URL=http://localhost:3000

# Security
BCRYPT_SALT_ROUNDS=10
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

> ❌ Never commit `.env` to version control. It's in `.gitignore`.

---

## 📜 Available Scripts

```bash
npm run dev          # Start dev server with nodemon
npm start            # Start production server
npm run db:push      # Push schema to DB (no migration file — good for dev)
npm run db:migrate   # Create migration file + apply (good for production)
npm run db:studio    # Open Prisma Studio (GUI for your DB)
npm run db:generate  # Regenerate Prisma client after schema changes
```

---

## 🧩 Module Breakdown

### Users Module
Handles all user self-service operations. Profile updates check for phone uniqueness before saving. Password change hashes the new password AND clears the refresh token — forcing re-login on all devices immediately. Account deactivation requires password confirmation and soft-deletes the account (`isActive: false`), preserving all order history and reviews.

### Admin Module
Admin-only operations locked behind double-guard middleware (`authenticate` + `authorize("ADMIN")`). Restaurant approval runs atomically and includes a placeholder comment for Phase 3 notification queue. Platform stats run all DB queries in parallel via `prisma.$transaction([...])` for maximum efficiency — 12 queries execute simultaneously instead of sequentially. Revenue counts only `DELIVERED` orders. The `toggleUserStatus` service guards against admins deactivating themselves or other admin accounts.

### Auth Module
Handles user registration, login, token refresh, and logout. Implements dual-token JWT with refresh token rotation and theft detection. Passwords are hashed with bcrypt. Refresh tokens are hashed with SHA-256 before DB storage.

### Restaurant Module
Restaurant owners can create and manage their restaurants. Newly created restaurants have `isApproved: false` — an admin must approve them before they appear in public listings. Owners can toggle open/closed status without admin approval.

### Menu Module
Each menu item belongs to a restaurant and has a `category` field. The `getMenu` service groups items by category for frontend rendering. Items are soft-deleted (`isAvailable: false`) rather than hard-deleted to preserve order history.

### Cart Module
One cart per user. The cart stores `restaurantId` and enforces that all items come from the same restaurant. Cart items snapshot the `unitPrice` at add-time — if a restaurant changes a price, your cart price is unaffected until you re-add. Quantity 0 on update removes the item.

### Order Module
Order placement runs inside a `prisma.$transaction()`. It: validates the cart is non-empty → checks restaurant is open and approved → checks all items are available → validates the delivery address → calculates subtotal/fee/tax → creates Order + OrderItems + Payment records → deletes the cart. If any step fails, the entire transaction rolls back.

---

## ❌ Error Handling

All errors follow the same JSON shape:

```json
{
  "success": false,
  "message": "Human-readable error message",
  "errors": [
    { "field": "email", "message": "Must be a valid email address." }
  ]
}
```

### Error Hierarchy

```
AppError (operational)        → Custom business errors you throw intentionally
Prisma P2002 (unique)         → Mapped to "A record with this X already exists."
Prisma P2025 (not found)      → Mapped to "The requested record was not found."
JsonWebTokenError             → Mapped to "Invalid token. Please log in again."
TokenExpiredError             → Mapped to "Your session has expired."
Unknown errors (bugs)         → "Something went wrong." in production (never exposes internals)
```

### In Development
Full stack trace, error object, and status are returned for debugging.

### In Production
Only `message` is returned for operational errors. Unknown bugs return a generic message.

---

## ✅ Validation

Validation uses `express-validator` chained in route definitions:

```javascript
// Route file
router.post("/register",
  registerValidator,   // ← array of body() rules
  validate,            // ← middleware that checks results, returns 422 if errors
  authController.register
);
```

Validation errors return **422 Unprocessable Entity**:
```json
{
  "success": false,
  "message": "Validation failed. Please check your input.",
  "errors": [
    { "field": "password", "message": "Password must be at least 8 characters." },
    { "field": "email", "message": "Must be a valid email address." }
  ]
}
```

---

## 🔐 Security Features

| Feature | Implementation |
|---|---|
| Password hashing | bcryptjs with configurable salt rounds |
| JWT storage | Access token in memory (frontend), refresh in HttpOnly cookie |
| Refresh token theft detection | Reuse of old token nukes all sessions |
| Helmet | Sets 15 security HTTP headers automatically |
| CORS | Whitelist-based, only allows configured frontend origin |
| Rate limiting | 100 req/15min globally, 10 req/15min on auth routes |
| Request size limit | JSON body capped at 10kb |
| SQL injection | Prevented by Prisma parameterized queries |
| Password in responses | Never returned — all Prisma queries use `select` to exclude `passwordHash` |
| Sensitive error exposure | Stack traces only in development mode |

---

## 🗺 Phase Roadmap

### ✅ Phase 1 — Core Backend (Current)
User auth, restaurants, menus, cart, order placement, order history.

### 🔲 Phase 2 — Real-Time & Caching
- Redis-based inventory reservation (temporary locks before DB writes)
- Redis session store for rate limiting (multi-instance safe)
- Socket.IO WebSocket layer for live order status updates
- Live delivery tracking

### 🔲 Phase 3 — Async Processing & Payments
- RabbitMQ message queues for notifications, invoice generation, analytics
- Razorpay / Stripe payment gateway integration
- Webhook-based payment confirmation
- Idempotent payment retry handling

### 🔲 Phase 4 — Intelligence & Scale
- Recommendation engine (weighted scoring: cuisine preference, order history, weather, time of day)
- Delivery partner assignment system
- Load testing with k6/JMeter
- Docker containerization
- CI/CD pipeline
- Monitoring dashboards (Grafana, Prometheus)

---

## 📐 Coding Conventions

### File Naming
```
kebab-case.js           → utilities (api-response.js)
camelCase.type.js       → module files (auth.service.js)
PascalCase.js           → classes (AppError.js)
```

### Variables & Functions
```javascript
camelCase               → variables, functions, parameters
PascalCase              → classes, React components
SCREAMING_SNAKE_CASE    → constants (HTTP_STATUS, USER_ROLES)
snake_case              → DB column names (via Prisma @map)
kebab-case              → API routes (/my-restaurants)
```

### Module Pattern
```javascript
// ✅ Named exports from service
export const registerUser = async ({ name, email }) => { ... };

// ✅ Import as namespace in controller
import * as authService from "./auth.service.js";
await authService.registerUser({ name, email });
```

### Controller Rule
Controllers must be ≤ 10 lines. If it's longer, business logic belongs in the service.

```javascript
// ✅ Correct — thin controller
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const result = await authService.registerUser({ name, email, password });
  sendSuccess(res, HTTP_STATUS.CREATED, "Account created.", result);
});
```

---

## 🏆 Resume Highlights

This project demonstrates the following production-grade engineering concepts:

1. **JWT refresh token rotation** — dual-token auth with HttpOnly cookie, SHA-256 token hashing, and reuse detection that invalidates all sessions on theft
2. **Atomic order placement** — `prisma.$transaction()` ensuring cart read, order creation, and cart deletion are all-or-nothing
3. **Price snapshotting** — order items store name + price at order time, immune to future menu changes
4. **Modular monolith** — domain-driven module structure ready to extract into microservices
5. **Layered architecture** — strict separation between routes, controllers, services, and data access
6. **Centralized error handling** — single error handler maps Prisma errors, JWT errors, and AppErrors to consistent HTTP responses
7. **Role-based authorization** — composable `authorize(...roles)` middleware
8. **Single-restaurant cart enforcement** — matches real-world delivery app constraint
9. **Soft deletes** — menu items marked unavailable rather than deleted, preserving referential integrity
10. **Scalability-first design** — rate limiter, constants file, DB indexes, pagination defaults, and placeholder env vars for Redis/RabbitMQ/payments already in place

---

## 📄 License

MIT — free to use for learning and portfolio purposes.

---

*Built as a resume-level portfolio project demonstrating production-grade Node.js backend engineering patterns.*
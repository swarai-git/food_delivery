# Smart Food Delivery Platform — Complete Architecture Reference

## Tech Stack (Phase 1)
- **Backend**: Node.js + Express.js
- **Database**: MariaDB
- **ORM**: Prisma
- **Auth**: JWT (access + refresh tokens)
- **Validation**: express-validator
- **Frontend** *(Phase 1 scaffold)*: React + Tailwind + React Query

---

## Backend Folder Structure

```
backend/
├── prisma/
│   └── schema.prisma              # Data models + DB config
│
├── src/
│   ├── server.js                  # Entry point — starts HTTP server, graceful shutdown
│   ├── app.js                     # Express config — middleware stack, route mounting
│   │
│   ├── config/
│   │   ├── database.js            # Prisma client singleton
│   │   └── constants.js           # HTTP status codes, enums, app-wide constants
│   │
│   ├── middleware/
│   │   ├── auth.js                # authenticate() + authorize() middleware
│   │   ├── errorHandler.js        # Global error handler — maps errors to HTTP responses
│   │   ├── notFound.js            # 404 handler for unmatched routes
│   │   └── validate.js            # express-validator result handler
│   │
│   ├── utils/
│   │   ├── AppError.js            # Custom error class (message + statusCode)
│   │   ├── apiResponse.js         # sendSuccess() + sendError() helpers
│   │   ├── asyncHandler.js        # Wraps async controllers — auto-forwards errors
│   │   └── jwt.js                 # Token generation, verification, cookie helpers
│   │
│   ├── validators/
│   │   ├── auth.validators.js     # Register, login, change-password rules
│   │   └── restaurant.validators.js
│   │
│   ├── routes/
│   │   └── index.js               # Central router — mounts all module routes
│   │
│   └── modules/                   # Domain-driven module structure
│       ├── auth/
│       │   ├── auth.service.js    # Business logic (register, login, refresh, logout)
│       │   ├── auth.controller.js # HTTP handlers — thin, just calls service
│       │   └── auth.routes.js     # Route definitions
│       │
│       ├── users/                 # (Scaffold — profile management in Phase 1 extension)
│       │
│       ├── restaurants/
│       │   ├── restaurant.service.js
│       │   ├── restaurant.controller.js
│       │   └── restaurant.routes.js
│       │
│       ├── menus/
│       │   ├── menu.service.js
│       │   ├── menu.controller.js
│       │   └── menu.routes.js
│       │
│       ├── cart/
│       │   ├── cart.service.js
│       │   ├── cart.controller.js
│       │   └── cart.routes.js
│       │
│       └── orders/
│           ├── order.service.js
│           ├── order.controller.js
│           └── order.routes.js
│
├── .env.example                   # Environment variable template
├── .gitignore
└── package.json
```

---

## Frontend Folder Structure (Phase 1 Scaffold)

```
frontend/
├── public/
│   └── index.html
│
├── src/
│   ├── main.jsx                   # React entry point
│   ├── App.jsx                    # Root component + React Query provider
│   │
│   ├── api/                       # All API calls live here (NOT in components)
│   │   ├── axiosInstance.js       # Axios config + interceptors (auth headers, token refresh)
│   │   ├── auth.api.js
│   │   ├── restaurant.api.js
│   │   ├── cart.api.js
│   │   └── order.api.js
│   │
│   ├── hooks/                     # Custom React Query hooks — wrap API calls
│   │   ├── useAuth.js             # useLogin(), useRegister(), useLogout()
│   │   ├── useRestaurants.js      # useRestaurants(), useRestaurant()
│   │   ├── useCart.js             # useCart(), useAddToCart(), useClearCart()
│   │   └── useOrders.js           # useOrders(), usePlaceOrder()
│   │
│   ├── store/                     # Zustand global state (non-server state)
│   │   ├── authStore.js           # User session, accessToken (in memory)
│   │   └── cartStore.js           # Local cart optimistic state
│   │
│   ├── pages/                     # Route-level components
│   │   ├── HomePage.jsx
│   │   ├── RestaurantPage.jsx
│   │   ├── CartPage.jsx
│   │   ├── OrderHistoryPage.jsx
│   │   ├── OrderDetailPage.jsx
│   │   └── auth/
│   │       ├── LoginPage.jsx
│   │       └── RegisterPage.jsx
│   │
│   ├── components/                # Reusable UI components
│   │   ├── common/
│   │   │   ├── Button.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Spinner.jsx
│   │   │   └── ErrorMessage.jsx
│   │   ├── restaurant/
│   │   │   ├── RestaurantCard.jsx
│   │   │   └── RestaurantGrid.jsx
│   │   ├── menu/
│   │   │   ├── MenuCategory.jsx
│   │   │   └── MenuItemCard.jsx
│   │   └── cart/
│   │       ├── CartDrawer.jsx
│   │       └── CartItem.jsx
│   │
│   ├── layouts/
│   │   ├── MainLayout.jsx         # Navbar + Footer wrapper
│   │   └── AuthLayout.jsx         # Centered card for auth pages
│   │
│   ├── routes/
│   │   ├── AppRoutes.jsx          # React Router config
│   │   └── ProtectedRoute.jsx     # Redirects to login if unauthenticated
│   │
│   └── utils/
│       ├── formatCurrency.js      # ₹ formatting
│       └── formatDate.js
│
├── .env.example
├── tailwind.config.js
└── package.json
```

---

## API Route Structure

### Authentication — `/api/v1/auth`
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/register` | Public | Create account |
| POST | `/login` | Public | Login, get tokens |
| POST | `/refresh` | Cookie | Get new access token |
| POST | `/logout` | Bearer | Invalidate session |
| GET | `/me` | Bearer | Get current user |

### Restaurants — `/api/v1/restaurants`
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/` | Public | List with filters |
| GET | `/:id` | Public | Single restaurant + menu |
| POST | `/` | OWNER | Create restaurant |
| PATCH | `/:id` | OWNER | Update restaurant |
| PATCH | `/:id/toggle-status` | OWNER | Open/close |
| GET | `/owner/my-restaurants` | OWNER | Owner's restaurants |

### Menu — `/api/v1/restaurants/:restaurantId/menu`
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/` | Public | Get menu grouped by category |
| POST | `/` | OWNER | Add menu item |
| PATCH | `/:menuItemId` | OWNER | Update item |
| DELETE | `/:menuItemId` | OWNER | Soft delete item |

### Cart — `/api/v1/cart`
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/` | Bearer | Get cart |
| POST | `/items` | Bearer | Add item |
| PATCH | `/items` | Bearer | Update quantity |
| DELETE | `/` | Bearer | Clear cart |

### Orders — `/api/v1/orders`
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/` | Bearer | Place order from cart |
| GET | `/` | Bearer | Order history |
| GET | `/:id` | Bearer | Order detail |
| PATCH | `/:id/cancel` | Bearer | Cancel order |
| PATCH | `/:id/status` | OWNER | Update status |

---

## Authentication Flow

```
Registration:
  Client → POST /register → Hash password → Create user
        → Generate access token (15min) + refresh token (7d)
        → Hash refresh token → Store in DB
        → Return: access token in body + refresh token in HttpOnly cookie

Login:
  Client → POST /login → Verify password
        → Generate new token pair
        → Return: same as registration

API Calls:
  Client → GET /api/v1/orders
        → Headers: { Authorization: "Bearer <accessToken>" }
        → authenticate middleware decodes token → attaches req.user

Token Refresh:
  When access token expires (401 response):
  Client → POST /refresh (automatically, via axios interceptor)
        → Cookie sends refresh token (browser does this automatically)
        → Server verifies + rotates refresh token
        → Returns new access token
        → Original request retried

Logout:
  Client → POST /logout
        → Server nullifies refresh token in DB
        → Clears cookie
        → Access token expires naturally (15min max)
```

---

## Service → Controller → Route Communication

```
Route File
  Defines: HTTP verb + path + middleware chain + controller function

Controller Function
  Receives: (req, res, next)
  Does: Extract data from req → call service → call sendSuccess/sendError
  Does NOT: Business logic, DB queries, error formatting

Service Function
  Receives: Plain JS values (no req/res)
  Does: Business logic, Prisma queries, validation logic
  Returns: Plain JS objects
  Throws: AppError with statusCode on business rule violations

Middleware
  authenticate: Verifies JWT → attaches req.user
  authorize: Checks req.user.role against allowed roles
  validate: Checks express-validator results → short-circuits with 422
  asyncHandler: Wraps async functions → forwards errors to next()
  errorHandler: Catches ALL errors → formats JSON response
```

---

## Error Handling Architecture

```
Business error → throw new AppError("message", 404)
                 ↓ asyncHandler catches it
                 ↓ next(error) called
                 ↓ errorHandler middleware
                 ↓ Maps Prisma errors (P2002, P2025) to AppErrors
                 ↓ Sends JSON: { success: false, message: "..." }

Development: Full stack trace + error details
Production:  Operational errors → safe message
             Unknown errors → "Something went wrong"
```

---

## Environment Variables

```bash
# Required for Phase 1
NODE_ENV=development
PORT=5000
DATABASE_URL="mysql://root:password@localhost:3306/food_platform_db"
JWT_ACCESS_SECRET=<64-char random hex>
JWT_REFRESH_SECRET=<64-char random hex>
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:3000
BCRYPT_SALT_ROUNDS=10

# Generate secrets with:
# node -e "require('crypto').randomBytes(64).toString('hex')"
```

---

## Implementation Order (Phase 1 Roadmap)

### Week 1 — Foundation
1. Set up MariaDB locally (`brew install mariadb` or Docker)
2. Create database: `CREATE DATABASE food_platform_db;`
3. Copy `.env.example` to `.env`, fill in values
4. Run `npm run db:push` to sync schema
5. Test health endpoint: `GET /api/v1/health`

### Week 2 — Auth Module
6. Test registration: `POST /api/v1/auth/register`
7. Test login: `POST /api/v1/auth/login`
8. Test protected route: `GET /api/v1/auth/me` with Bearer token
9. Test token refresh via cookie

### Week 3 — Restaurant + Menu
10. Register as RESTAURANT_OWNER role
11. Create a restaurant (isApproved = false by default)
12. Update DB directly to approve: `UPDATE restaurants SET is_approved = 1 WHERE id = '...'`
13. Add menu items to restaurant
14. List restaurants (public), verify only approved show

### Week 4 — Cart + Orders
15. Add items to cart
16. Test single-restaurant enforcement (try adding from different restaurant)
17. Place order
18. Verify cart clears after order
19. Check order history
20. Test order cancellation

### Week 5 — Frontend Scaffold
21. `npm create vite@latest frontend -- --template react`
22. Install: `npm install axios react-query zustand react-router-dom`
23. Set up axiosInstance with interceptors
24. Build auth pages (login/register)
25. Build restaurant listing page
26. Build cart drawer
27. Build order flow

---

## Coding Conventions

### Naming
- **Files**: `kebab-case.js` for utilities, `camelCase.module.js` for modules
- **Variables/Functions**: `camelCase`
- **Classes**: `PascalCase`
- **Constants**: `SCREAMING_SNAKE_CASE`
- **DB columns**: `snake_case` (via Prisma `@map`)
- **API routes**: `kebab-case` (`/my-restaurants`)
- **Environment variables**: `SCREAMING_SNAKE_CASE`

### Code Style
- ES Modules (`import`/`export`) throughout — set `"type": "module"` in package.json
- Async/await over `.then()/.catch()` chains
- Destructure function parameters: `({ name, email })` not `(data)`
- Never return sensitive fields (passwordHash) — always use `select` in Prisma queries
- One responsibility per function — services under 50 lines per function ideally

---

## Scalability Notes (Future Phases)

### Phase 2 Ready (Redis)
- Rate limiter in app.js uses in-memory store — swap with `rate-limit-redis`
- Cart operations can be moved to Redis for sub-millisecond reads
- Session store: replace DB refresh token lookup with Redis TTL

### Phase 3 Ready (RabbitMQ)
- Order placement already isolated in `order.service.js`
- After `order.create`, publish event to queue (non-blocking)
- Notification, analytics, invoice services become queue consumers

### Phase 3 Ready (Payments)
- Payment table already has `gatewayOrderId` and `gatewayPaymentId` fields
- `idempotencyKey` field already exists for duplicate prevention
- Just add Razorpay/Stripe service and webhook route

### Phase 4 Ready (WebSockets)
- Order status updates → emit Socket.IO event from `updateOrderStatus` service
- Delivery tracking → separate delivery module with location updates

---

## Resume Highlights This Architecture Demonstrates

1. **Modular monolith** — domain-driven, each module self-contained
2. **JWT refresh token rotation** with HttpOnly cookie + DB-hashed token + reuse detection
3. **Transactional order placement** — Prisma `$transaction` guarantees atomicity
4. **Price snapshotting** — order items store name/price at order time
5. **Single-restaurant cart enforcement** — business rule in service layer
6. **Soft deletes** on menu items — preserves order history integrity
7. **Role-based authorization** — composable middleware
8. **Centralized error handling** — AppError class + errorHandler middleware
9. **asyncHandler wrapper** — clean controllers without try/catch noise
10. **Environment-aware logging** — full stack in dev, safe messages in prod
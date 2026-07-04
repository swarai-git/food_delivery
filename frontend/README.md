# 🍔 QuickBite — Frontend

> A Zomato-inspired food delivery frontend built with **React · Vite · Tailwind CSS · React Query · Zustand**

---

## 📋 Table of Contents

- [Tech Stack](#-tech-stack)
- [Folder Structure](#-folder-structure)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Environment Variables](#-environment-variables)
- [Running the App](#-running-the-app)
- [Pages & Routes](#-pages--routes)
- [Architecture Overview](#-architecture-overview)
- [State Management](#-state-management)
- [API Layer](#-api-layer)
- [Authentication Flow](#-authentication-flow)
- [Component Library](#-component-library)
- [Test Credentials](#-test-credentials)
- [Common Issues](#-common-issues)

---

## 🛠 Tech Stack

| Technology | Purpose |
|---|---|
| React 18 | UI framework |
| Vite 5 | Build tool + dev server |
| Tailwind CSS 3 | Utility-first styling |
| React Router DOM 6 | Client-side routing |
| TanStack React Query 5 | Server state, caching, mutations |
| Zustand 4 | Client state (auth session, cart count) |
| Axios | HTTP client with JWT interceptors |
| React Hot Toast | Toast notifications |
| Lucide React | Icon library |

---

## 📁 Folder Structure

```
quickbite-frontend/
│
├── public/
│
├── src/
│   ├── api/                        # All HTTP call functions
│   │   ├── axiosInstance.js        # Base URL · JWT header · 401 auto-refresh
│   │   ├── auth.api.js             # login · register · logout · getMe · refresh
│   │   ├── restaurant.api.js       # list · getById · create · update · toggle
│   │   ├── menu.api.js             # getMenu · addItem · updateItem · deleteItem
│   │   ├── cart.api.js             # getCart · addItem · updateItem · clearCart
│   │   ├── order.api.js            # placeOrder · getHistory · getById · cancel
│   │   ├── user.api.js             # profile · addresses · changePassword
│   │   └── admin.api.js            # stats · restaurants · users · orders
│   │
│   ├── store/                      # Zustand — client-only state
│   │   ├── authStore.js            # user · accessToken · isAuthenticated
│   │   └── cartStore.js            # itemCount · restaurantId (navbar badge)
│   │
│   ├── hooks/                      # React Query hooks (wrap API calls)
│   │   ├── useAuth.js              # useLogin · useRegister · useLogout
│   │   ├── useRestaurants.js       # useRestaurants · useRestaurant · useMenu
│   │   ├── useCart.js              # useCart · useAddToCart · useUpdateCartItem
│   │   ├── useOrders.js            # useOrders · usePlaceOrder · useCancelOrder
│   │   └── useUser.js              # useProfile · useAddresses · useUpdateProfile
│   │
│   ├── routes/
│   │   ├── AppRoutes.jsx           # All routes with lazy loading
│   │   └── ProtectedRoute.jsx      # ProtectedRoute · RoleRoute · GuestRoute
│   │
│   ├── components/
│   │   ├── common/                 # Reusable base UI
│   │   │   ├── Button.jsx          # primary · outline · ghost · danger variants
│   │   │   ├── Input.jsx           # label + icon + error support
│   │   │   ├── Spinner.jsx         # inline + full-page spinner
│   │   │   └── EmptyState.jsx      # empty list placeholder
│   │   │
│   │   ├── layout/                 # App shell
│   │   │   ├── Navbar.jsx          # Logo · cart badge · user dropdown
│   │   │   ├── MainLayout.jsx      # Navbar + footer wrapper
│   │   │   ├── AuthLayout.jsx      # Centered card for auth pages
│   │   │   └── AuthInitializer.jsx # Silent session restore on page load
│   │   │
│   │   ├── restaurant/
│   │   │   └── RestaurantCard.jsx  # Card: image · rating · delivery info
│   │   ├── menu/                   # (next batch)
│   │   ├── cart/                   # (next batch)
│   │   └── order/                  # (next batch)
│   │
│   ├── pages/
│   │   ├── HomePage.jsx            # Hero + cuisine filters + restaurant grid
│   │   ├── RestaurantPage.jsx      # Menu grouped by category + add to cart
│   │   ├── CartPage.jsx            # Cart items + quantity controls
│   │   ├── CheckoutPage.jsx        # Address picker + place order
│   │   ├── OrdersPage.jsx          # Order history list
│   │   ├── OrderDetailPage.jsx     # Order breakdown + status + cancel
│   │   ├── ProfilePage.jsx         # Profile + addresses + password
│   │   ├── auth/
│   │   │   ├── LoginPage.jsx
│   │   │   └── RegisterPage.jsx
│   │   ├── owner/
│   │   │   ├── OwnerDashboard.jsx
│   │   │   └── OwnerMenuPage.jsx
│   │   └── admin/
│   │       ├── AdminDashboard.jsx
│   │       ├── AdminRestaurants.jsx
│   │       ├── AdminUsers.jsx
│   │       └── AdminOrders.jsx
│   │
│   ├── utils/
│   │   └── format.js               # formatCurrency · formatDate · statusColor
│   │
│   ├── App.jsx                     # QueryClient + BrowserRouter + Toaster
│   ├── main.jsx                    # React DOM entry point
│   └── index.css                   # Tailwind directives + custom classes
│
├── .env                            # Local env (not committed)
├── .env.example                    # Template — copy this to .env
├── tailwind.config.js              # Brand colors + shadows + fonts
├── vite.config.js
├── postcss.config.js
└── package.json
```

---

## ✅ Prerequisites

| Tool | Minimum Version | How to Check |
|---|---|---|
| Node.js | 18.0+ | `node --version` |
| npm | 9.0+ | `npm --version` |
| Backend running | Port 5000 | `http://localhost:5000/api/v1/health` |

> ⚠️ Start the **backend first** before running the frontend. All data comes from the backend API.

---

## 📦 Installation

### Step 1 — Go to the frontend folder

```bash
cd quickbite-frontend
```

### Step 2 — Install dependencies

```bash
npm install
```

**What gets installed:**

```
Core
  react                    UI framework
  react-dom                DOM rendering
  react-router-dom         Client-side routing

Data & State
  @tanstack/react-query    Server state: caching, fetching, mutations
  zustand                  Client state: auth session, cart count
  axios                    HTTP client with interceptors

UI
  react-hot-toast          Toast notifications
  lucide-react             Icons

Build
  vite                     Dev server + bundler
  tailwindcss              Utility CSS framework
  postcss                  CSS processing
  autoprefixer             CSS vendor prefixes
```

### Step 3 — Create your .env file

```bash
cp .env.example .env
```

The default `.env` works for local development — no changes needed.

---

## ⚙️ Environment Variables

```env
# .env
VITE_API_BASE_URL=http://localhost:5000/api/v1
VITE_APP_NAME=QuickBite
```

| Variable | Description | Default |
|---|---|---|
| `VITE_API_BASE_URL` | Backend API URL | `http://localhost:5000/api/v1` |
| `VITE_APP_NAME` | App display name | `QuickBite` |

> All Vite env variables must start with `VITE_` to work in the browser.

---

## 🚀 Running the App

### Start both servers (required)

**Terminal 1 — Backend**
```bash
cd backend
npm run dev
# Running at: http://localhost:5000
```

**Terminal 2 — Frontend**
```bash
cd quickbite-frontend
npm run dev
# Running at: http://localhost:5173
```

Open **http://localhost:5173** in your browser.

### Other commands

```bash
npm run build      # Production build → dist/
npm run preview    # Preview production build locally
npm run lint       # Run ESLint
```

---

## 📡 Pages & Routes

| Route | Page | Access | Status |
|---|---|---|---|
| `/` | Home — search + restaurant grid | Public | ✅ Done |
| `/login` | Login | Guest only | ✅ Done |
| `/register` | Register | Guest only | ✅ Done |
| `/restaurants/:id` | Restaurant + menu | Public | 🔲 Next |
| `/cart` | Cart review | Login required | 🔲 Next |
| `/checkout` | Place order | Login required | 🔲 Next |
| `/orders` | Order history | Login required | 🔲 Next |
| `/orders/:id` | Order detail | Login required | 🔲 Next |
| `/profile` | Profile + addresses | Login required | 🔲 Next |
| `/owner/dashboard` | Owner dashboard | OWNER role | 🔲 Next |
| `/owner/restaurants/:id/menu` | Menu management | OWNER role | 🔲 Next |
| `/admin` | Admin stats | ADMIN role | 🔲 Next |
| `/admin/restaurants` | Restaurant approvals | ADMIN role | 🔲 Next |
| `/admin/users` | User management | ADMIN role | 🔲 Next |
| `/admin/orders` | All orders | ADMIN role | 🔲 Next |

### Route guard types

```
GuestRoute      Logged-in users are redirected away from /login and /register
ProtectedRoute  Unauthenticated users are redirected to /login
RoleRoute       Wrong role users are redirected to /
```

---

## 🏗 Architecture Overview

```
Component
    │  calls custom hook
    ▼
Custom Hook  (useCart, useOrders, etc.)
    │  uses React Query useQuery / useMutation
    ▼
API Function  (src/api/*.api.js)
    │  calls axios instance
    ▼
Axios Instance  (axiosInstance.js)
    │  injects Authorization: Bearer <token>
    │  on 401: calls /auth/refresh → retries request
    ▼
Backend API  (localhost:5000/api/v1)
    │
    ▼
Response → React Query cache updates → components re-render
```

---

## 🗄 State Management

### Two types of state — handled by different tools

| State Type | Tool | Examples |
|---|---|---|
| Server state | React Query | Restaurants, cart, orders, profile |
| Client state | Zustand | Access token, user info, cart item count |

### Auth Store

```js
// Holds
{
  user: { id, name, email, role },
  accessToken: "eyJ...",       // In memory — never localStorage
  isAuthenticated: true,
  isInitialized: true,         // false until first session check completes
}

// Key methods
setAuth(user, token)           // Called on login / register / refresh
setAccessToken(token)          // Called by axios on token refresh
logout()                       // Clears all auth state
isAdmin()                      // true if role === ADMIN
isOwner()                      // true if role === RESTAURANT_OWNER
```

### Cart Store

```js
// Holds
{
  itemCount: 3,                // Drives navbar badge number
  restaurantId: "uuid",        // Which restaurant's cart is active
}
```

### Why access token in memory and not localStorage?

`localStorage` is readable by any JavaScript on the page. If there is ever an XSS vulnerability, attackers can steal the token. Memory state is wiped on page refresh — the app silently gets a new token from the HttpOnly refresh cookie on every load.

---

## 🌐 API Layer

### Auto token refresh

When any API call returns `401`:
1. Axios interceptor catches the error
2. Calls `POST /auth/refresh` — the HttpOnly cookie is sent automatically by the browser
3. Receives a new access token
4. Saves it to Zustand store
5. Retries the original request with the new token
6. If refresh fails → logs out → redirects to `/login`

You never handle this manually. Every API call just works.

---

## 🔐 Authentication Flow

```
App loads
    │
    ▼
AuthInitializer.jsx
    ├── POST /auth/refresh  (HttpOnly cookie sent automatically)
    │       ├── Success → GET /auth/me → setAuth() → renders as logged-in user
    │       └── Failure → setInitialized() → renders as guest
    │
User logs in
    ├── POST /auth/login
    ├── access token  → Zustand memory store
    └── refresh token → HttpOnly cookie (set by server, unreadable by JS)

Access token expires (after 15 min)
    └── Next API call hits 401
            └── Axios interceptor refreshes silently → retries request
```

---

## 🎨 Component Library

### Button

```jsx
<Button variant="primary" size="lg" loading={isPending} fullWidth>
  Place Order
</Button>

<Button variant="outline" onClick={handleCancel}>Cancel</Button>
<Button variant="danger" size="sm">Delete</Button>
<Button variant="ghost">Back</Button>
```

### Input

```jsx
<Input
  label="Email address"
  type="email"
  placeholder="you@example.com"
  icon={Mail}
  value={form.email}
  onChange={(e) => setForm({ ...form, email: e.target.value })}
  error={errors.email}
/>
```

### Spinner

```jsx
<Spinner />           // Small inline spinner
<Spinner size="lg" /> // Large spinner
<PageSpinner />       // Full page centered — used during data loading
```

### EmptyState

```jsx
<EmptyState
  icon={ShoppingCart}
  title="Your cart is empty"
  description="Browse restaurants and add items to get started."
  action={
    <Button onClick={() => navigate("/")}>Browse Restaurants</Button>
  }
/>
```

### CSS utility classes (available everywhere)

```css
.btn-primary       Primary red button
.btn-outline       Outlined red button
.btn-ghost         Ghost/transparent button
.input-field       Styled input with focus ring
.card              White card with shadow + hover effect
.badge-veg         Green veg indicator dot
.badge-nonveg      Red non-veg indicator dot
```

---

## 🔑 Test Credentials

All accounts use password: **`Test@1234`**

| Email | Role | What you can test |
|---|---|---|
| `customer1@foodapp.com` | Customer | Browse, cart, orders, profile (has 2 addresses, past orders) |
| `customer2@foodapp.com` | Customer | Browse, cart, orders |
| `customer3@foodapp.com` | Customer | Browse, cart, orders |
| `owner1@foodapp.com` | Restaurant Owner | Manage Spice Garden + Pizza Palace |
| `owner2@foodapp.com` | Restaurant Owner | Manage Dragon Wok + Health Bowl |
| `admin@foodapp.com` | Admin | Full platform access |

> The Login page has **Quick Test Login** buttons — click Customer, Owner, or Admin to auto-fill the credentials, then hit Sign In.

---

## 🐛 Common Issues & Fixes

### CORS error in browser console

The backend CORS setting must match the frontend URL.

In `backend/.env`:
```env
FRONTEND_URL=http://localhost:5173
```
Restart the backend after changing `.env`.

---

### Blank page / no restaurants showing

Check that the backend is running:
```bash
curl http://localhost:5000/api/v1/health
```
If it fails, start the backend: `npm run dev` in the backend folder.

---

### Network Error on login

Backend is not running or the port is wrong. Check:
```bash
# backend/.env
PORT=5000
```

---

### Login succeeds but redirects to blank page

A page component is likely missing. All non-built pages are stubs — they show "Coming next". This is expected for pages not yet built.

---

### `401 Unauthorized` on every request after login

The refresh token cookie may not be set. Make sure:
1. Backend has `credentials: true` in CORS config ✅ (already set)
2. Frontend axios has `withCredentials: true` ✅ (already set)
3. Both frontend and backend are on `localhost` (not different domains)

---

## 🗺 What's Next

**Next batch of pages to build:**

1. `RestaurantPage` — full menu, category tabs, add to cart, veg filter
2. `CartPage` — item list, quantity +/-, subtotal, proceed to checkout
3. `CheckoutPage` — pick address, payment method, place order
4. `OrdersPage` — paginated history with status badges
5. `OrderDetailPage` — full receipt, item list, cancel button
6. `ProfilePage` — edit profile, saved addresses, change password
7. `OwnerDashboard` — restaurant cards, live orders, open/close toggle
8. `AdminDashboard` — stats, pending approvals, recent orders

---

*QuickBite Frontend — Phase 2A*

---

## 🎨 Step 8 — Polish (Complete)

### Skeleton Loaders
Every data-heavy page now shows skeleton loaders instead of spinners while data loads.

| Skeleton | Used in |
|---|---|
| `RestaurantGridSkeleton` | Home page — 8 card skeletons while restaurants load |
| `MenuItemSkeleton` | Restaurant page — item placeholders while menu loads |
| `OrderCardSkeleton` | Orders page — 4 card skeletons while order history loads |
| `StatCardSkeleton` | Admin dashboard — 4 stat card placeholders |
| `ProfileSkeleton` | Profile page loading state |

### Error Boundary
`ErrorBoundary` wraps all routes. Any rendering crash shows a clean "Something went wrong" screen with Try Again + Go Home buttons instead of a white blank screen. Shows full stack trace in development only.

### 404 Page
Unknown routes now show a proper 404 page with the QuickBite brand, a friendly message, and Back + Browse Restaurants buttons.

### Performance
- All pages are **lazy loaded** via `React.lazy()` — initial bundle is smaller
- `Suspense` fallback shows `PageSpinner` while the page chunk loads
- React Query caches all server data — navigation between pages is instant on revisit
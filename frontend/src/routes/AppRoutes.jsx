// src/routes/AppRoutes.jsx
import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute, RoleRoute, GuestRoute } from "./ProtectedRoute";
import { PageSpinner } from "../components/common/Spinner";
import ErrorBoundary from "../components/common/ErrorBoundary";

// Lazy load all pages for code splitting
const HomePage           = lazy(() => import("../pages/HomePage"));
const LoginPage          = lazy(() => import("../pages/auth/LoginPage"));
const RegisterPage       = lazy(() => import("../pages/auth/RegisterPage"));
const RestaurantPage     = lazy(() => import("../pages/RestaurantPage"));
const CartPage           = lazy(() => import("../pages/CartPage"));
const CheckoutPage       = lazy(() => import("../pages/CheckoutPage"));
const OrdersPage         = lazy(() => import("../pages/OrdersPage"));
const OrderDetailPage    = lazy(() => import("../pages/OrderDetailPage"));
const ProfilePage        = lazy(() => import("../pages/ProfilePage"));
const OwnerDashboard     = lazy(() => import("../pages/owner/OwnerDashboard"));
const OwnerMenuPage      = lazy(() => import("../pages/owner/OwnerMenuPage"));
const AdminDashboard     = lazy(() => import("../pages/admin/AdminDashboard"));
const AdminRestaurants   = lazy(() => import("../pages/admin/AdminRestaurants"));
const AdminUsers         = lazy(() => import("../pages/admin/AdminUsers"));
const AdminOrders        = lazy(() => import("../pages/admin/AdminOrders"));
const NotFoundPage       = lazy(() => import("../pages/NotFoundPage"));

const AppRoutes = () => (
  <ErrorBoundary>
    <Suspense fallback={<PageSpinner />}>
      <Routes>
        {/* Public */}
        <Route path="/" element={<HomePage />} />
        <Route path="/restaurants/:restaurantId" element={<RestaurantPage />} />

        {/* Guest only */}
        <Route path="/login"    element={<GuestRoute><LoginPage /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />

        {/* Customer protected */}
        <Route path="/cart"     element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
        <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
        <Route path="/orders"   element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
        <Route path="/orders/:orderId" element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />
        <Route path="/profile"  element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

        {/* Restaurant Owner */}
        <Route path="/owner/dashboard" element={
          <RoleRoute roles={["RESTAURANT_OWNER", "ADMIN"]}><OwnerDashboard /></RoleRoute>
        } />
        <Route path="/owner/restaurants/:restaurantId/menu" element={
          <RoleRoute roles={["RESTAURANT_OWNER", "ADMIN"]}><OwnerMenuPage /></RoleRoute>
        } />

        {/* Admin */}
        <Route path="/admin" element={
          <RoleRoute roles={["ADMIN"]}><AdminDashboard /></RoleRoute>
        } />
        <Route path="/admin/restaurants" element={
          <RoleRoute roles={["ADMIN"]}><AdminRestaurants /></RoleRoute>
        } />
        <Route path="/admin/users" element={
          <RoleRoute roles={["ADMIN"]}><AdminUsers /></RoleRoute>
        } />
        <Route path="/admin/orders" element={
          <RoleRoute roles={["ADMIN"]}><AdminOrders /></RoleRoute>
        } />

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  </ErrorBoundary>
);

export default AppRoutes;
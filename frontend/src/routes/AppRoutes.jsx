
import { lazy, Suspense } from "react";
import { Routes, Route }  from "react-router-dom";
import { ProtectedRoute, RoleRoute, GuestRoute } from "./ProtectedRoute";
import { PageSpinner }    from "../components/common/Spinner";
import ErrorBoundary      from "../components/common/ErrorBoundary";

const HomePage           = lazy(() => import("../pages/HomePage"));
const LoginPage          = lazy(() => import("../pages/auth/LoginPage"));
const RegisterPage       = lazy(() => import("../pages/auth/RegisterPage"));
const VerifyEmailPage    = lazy(() => import("../pages/auth/VerifyEmailPage"));
const RestaurantPage     = lazy(() => import("../pages/RestaurantPage"));
const CartPage           = lazy(() => import("../pages/CartPage"));
const CheckoutPage       = lazy(() => import("../pages/CheckoutPage"));
const OrdersPage         = lazy(() => import("../pages/OrdersPage"));
const OrderDetailPage    = lazy(() => import("../pages/OrderDetailPage"));
const ProfilePage        = lazy(() => import("../pages/ProfilePage"));
const PaymentHistoryPage = lazy(() => import("../pages/PaymentHistoryPage"));
const TrackOrderPage     = lazy(() => import("../pages/TrackOrderPage"));
const AgentDashboard     = lazy(() => import("../pages/delivery/AgentDashboard"));
const OwnerDashboard     = lazy(() => import("../pages/owner/OwnerDashboard"));
const OwnerAnalytics     = lazy(() => import("../pages/owner/OwnerAnalytics"));
const OwnerMenuPage      = lazy(() => import("../pages/owner/OwnerMenuPage"));
const OwnerOrders        = lazy(() => import("../pages/owner/OwnerOrders"));        // ← NEW
const AdminDashboard     = lazy(() => import("../pages/admin/AdminDashboard"));
const AdminAnalytics     = lazy(() => import("../pages/admin/AdminAnalytics"));
const AdminRestaurants   = lazy(() => import("../pages/admin/AdminRestaurants"));
const AdminUsers         = lazy(() => import("../pages/admin/AdminUsers"));
const AdminOrders        = lazy(() => import("../pages/admin/AdminOrders"));
const ApplyOwnerPage     = lazy(() => import("../pages/ApplyOwnerPage"));
const NotFoundPage       = lazy(() => import("../pages/NotFoundPage"));

const AppRoutes = () => (
  <ErrorBoundary>
    <Suspense fallback={<PageSpinner />}>
      <Routes>

        {/* Public */}
        <Route path="/"                          element={<HomePage />} />
        <Route path="/restaurants/:restaurantId" element={<RestaurantPage />} />
        <Route path="/verify-email"              element={<VerifyEmailPage />} />

        {/* Guest only */}
        <Route path="/login"    element={<GuestRoute><LoginPage /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />

        {/* Customer protected */}
        <Route path="/cart"                      element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
        <Route path="/checkout"                  element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
        <Route path="/orders"                    element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
        <Route path="/orders/:orderId"           element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />
        <Route path="/orders/:orderId/track"     element={<ProtectedRoute><TrackOrderPage /></ProtectedRoute>} />
        <Route path="/profile"                   element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/apply-owner"               element={<ProtectedRoute><ApplyOwnerPage /></ProtectedRoute>} />
        <Route path="/payment-history"           element={<ProtectedRoute><PaymentHistoryPage /></ProtectedRoute>} />

        {/* Delivery Agent */}
        <Route path="/agent/dashboard" element={
          <RoleRoute roles={["DELIVERY_PARTNER"]}>
            <AgentDashboard />
          </RoleRoute>
        } />

        {/* Restaurant Owner */}
        <Route path="/owner/dashboard" element={
          <RoleRoute roles={["RESTAURANT_OWNER", "ADMIN"]}>
            <OwnerDashboard />
          </RoleRoute>
        } />
        <Route path="/owner/orders" element={                                         // ← NEW
          <RoleRoute roles={["RESTAURANT_OWNER", "ADMIN"]}>
            <OwnerOrders />
          </RoleRoute>
        } />
        <Route path="/owner/restaurants/:restaurantId/menu" element={
          <RoleRoute roles={["RESTAURANT_OWNER", "ADMIN"]}>
            <OwnerMenuPage />
          </RoleRoute>
        } />
        <Route path="/owner/analytics" element={
          <RoleRoute roles={["RESTAURANT_OWNER", "ADMIN"]}>
            <OwnerAnalytics />
          </RoleRoute>
        } />

        {/* Admin */}
        <Route path="/admin"             element={<RoleRoute roles={["ADMIN"]}><AdminDashboard /></RoleRoute>} />
        <Route path="/admin/analytics"   element={<RoleRoute roles={["ADMIN"]}><AdminAnalytics /></RoleRoute>} />
        <Route path="/admin/restaurants" element={<RoleRoute roles={["ADMIN"]}><AdminRestaurants /></RoleRoute>} />
        <Route path="/admin/users"       element={<RoleRoute roles={["ADMIN"]}><AdminUsers /></RoleRoute>} />
        <Route path="/admin/orders"      element={<RoleRoute roles={["ADMIN"]}><AdminOrders /></RoleRoute>} />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  </ErrorBoundary>
);

export default AppRoutes;

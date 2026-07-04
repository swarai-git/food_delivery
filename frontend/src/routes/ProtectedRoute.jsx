// src/routes/ProtectedRoute.jsx
import { Navigate, useLocation } from "react-router-dom";
import useAuthStore from "../store/authStore";
import { PageSpinner } from "../components/common/Spinner";

// Requires authentication
export const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isInitialized } = useAuthStore();
  const location = useLocation();

  if (!isInitialized) return <PageSpinner />;
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
};

// Requires specific role(s)
export const RoleRoute = ({ children, roles }) => {
  const { isAuthenticated, isInitialized, user } = useAuthStore();
  const location = useLocation();

  if (!isInitialized) return <PageSpinner />;
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />;
  if (!roles.includes(user?.role)) return <Navigate to="/" replace />;
  return children;
};

// Redirect logged-in users away from auth pages
export const GuestRoute = ({ children }) => {
  const { isAuthenticated, isInitialized, user } = useAuthStore();

  if (!isInitialized) return <PageSpinner />;
  if (isAuthenticated) {
    if (user?.role === "ADMIN") return <Navigate to="/admin" replace />;
    if (user?.role === "RESTAURANT_OWNER") return <Navigate to="/owner/dashboard" replace />;
    return <Navigate to="/" replace />;
  }
  return children;
};
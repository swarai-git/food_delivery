// src/components/layout/AuthInitializer.jsx
// Runs once on app load — calls /auth/refresh via cookie
// to restore the user session silently without login prompt.
import { useEffect } from "react";
import { authApi } from "../../api/auth.api";
import useAuthStore from "../../store/authStore";

const AuthInitializer = () => {
  const { setAuth, setInitialized } = useAuthStore();

  useEffect(() => {
    const init = async () => {
      try {
        // Try to get a new access token using the HttpOnly refresh cookie
        const { data: refreshData } = await authApi.refresh();
        const newToken = refreshData.data.accessToken;

        // Now fetch the user profile
        const { data: meData } = await authApi.getMe();

        // Inject token so the /me call works
        useAuthStore.getState().setAccessToken(newToken);
        setAuth(meData.data.user, newToken);
      } catch {
        // No valid session — mark as initialized so app renders
        setInitialized();
      }
    };
    init();
  }, []);

  return null;
};

export default AuthInitializer;
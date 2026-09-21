// src/components/layout/AuthInitializer.jsx
import { useEffect } from "react";
import { authApi }   from "../../api/auth.api";
import useAuthStore  from "../../store/authStore";

const AuthInitializer = () => {
  const { setAuth, setInitialized } = useAuthStore();

  useEffect(() => {
    const init = async () => {
      try {
        // Refresh returns both token AND user in one call
        const { data: refreshData } = await authApi.refresh();
        const newToken = refreshData.data.accessToken;

        // Set token first so /me call is authorized
        useAuthStore.getState().setAccessToken(newToken);

        // Get user profile
        const { data: meData } = await authApi.getMe();
        setAuth(meData.data.user, newToken);
      } catch {
        // No valid session — render as guest
        setInitialized();
      }
    };
    init();
  }, []); // ← runs ONCE on app mount only

  return null;
};

export default AuthInitializer;
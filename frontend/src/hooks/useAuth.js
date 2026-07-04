// ============================================================
// src/hooks/useAuth.js
// ============================================================

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { authApi } from "../api/auth.api";
import useAuthStore from "../store/authStore";
import useCartStore from "../store/cartStore";

// Initialize auth state on app load — silently refresh token
export const useInitAuth = () => {
  const { setAuth, setInitialized } = useAuthStore();

  return useQuery({
    queryKey: ["auth", "init"],
    queryFn: async () => {
      try {
        const { data } = await authApi.getMe();
        setAuth(data.data.user, useAuthStore.getState().accessToken);
        return data.data.user;
      } catch {
        setInitialized();
        return null;
      }
    },
    retry: false,
    staleTime: Infinity,
  });
};

export const useLogin = () => {
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: ({ data }) => {
      setAuth(data.data.user, data.data.accessToken);
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      toast.success(`Welcome back, ${data.data.user.name.split(" ")[0]}! 👋`);

      // Redirect based on role
      const role = data.data.user.role;
      if (role === "ADMIN") navigate("/admin");
      else if (role === "RESTAURANT_OWNER") navigate("/owner/dashboard");
      else navigate("/");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Login failed. Please try again.");
    },
  });
};

export const useRegister = () => {
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: authApi.register,
    onSuccess: ({ data }) => {
      setAuth(data.data.user, data.data.accessToken);
      toast.success("Account created successfully! 🎉");
      navigate("/");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Registration failed.");
    },
  });
};

export const useLogout = () => {
  const { logout } = useAuthStore();
  const { clearCart } = useCartStore();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.logout,
    onSettled: () => {
      logout();
      clearCart();
      queryClient.clear();
      navigate("/login");
      toast.success("Logged out successfully.");
    },
  });
};
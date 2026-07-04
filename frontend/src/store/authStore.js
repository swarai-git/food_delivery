// ============================================================
// src/store/authStore.js
// ============================================================
// WHY ZUSTAND over Context: Zustand doesn't re-render the
// entire tree on every state change. Only components that
// subscribe to specific slices re-render.
//
// WHY TOKEN IN MEMORY (not localStorage):
// localStorage is readable by any JS on the page (XSS risk).
// Memory store is wiped on page refresh — that's intentional.
// On refresh, the app calls /auth/refresh using the HttpOnly
// cookie to get a new access token silently.
// ============================================================

import { create } from "zustand";

const useAuthStore = create((set, get) => ({
  // State
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isInitialized: false, // true after initial /auth/me check completes

  // Actions
  setAuth: (user, accessToken) =>
    set({ user, accessToken, isAuthenticated: true, isInitialized: true }),

  setAccessToken: (accessToken) =>
    set({ accessToken }),

  setInitialized: () =>
    set({ isInitialized: true }),

  logout: () =>
    set({ user: null, accessToken: null, isAuthenticated: false }),

  updateUser: (updates) =>
    set((state) => ({ user: { ...state.user, ...updates } })),

  // Selectors
  isAdmin: () => get().user?.role === "ADMIN",
  isOwner: () => get().user?.role === "RESTAURANT_OWNER",
  isCustomer: () => get().user?.role === "CUSTOMER",
}));

export default useAuthStore;
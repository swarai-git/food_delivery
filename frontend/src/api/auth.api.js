// ============================================================
// src/api/auth.api.js
// ============================================================
import api from "./axiosInstance";

export const authApi = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  logout: () => api.post("/auth/logout"),
  getMe: () => api.get("/auth/me"),
  refresh: () => api.post("/auth/refresh"),
};
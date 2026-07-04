// ============================================================
// src/api/admin.api.js
// ============================================================
import api from "./axiosInstance";

export const adminApi = {
  getStats: () => api.get("/admin/stats"),
  getAllRestaurants: (params) => api.get("/admin/restaurants", { params }),
  getPendingRestaurants: (params) => api.get("/admin/restaurants/pending", { params }),
  approveRestaurant: (id, action, reason) =>
    api.patch(`/admin/restaurants/${id}/approval`, { action, reason }),
  getAllUsers: (params) => api.get("/admin/users", { params }),
  getUserById: (id) => api.get(`/admin/users/${id}`),
  toggleUserStatus: (id) => api.patch(`/admin/users/${id}/toggle-status`),
  getAllOrders: (params) => api.get("/admin/orders", { params }),
};
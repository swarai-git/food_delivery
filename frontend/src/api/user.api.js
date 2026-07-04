// ============================================================
// src/api/user.api.js
// ============================================================
import api from "./axiosInstance";

export const userApi = {
  getProfile: () => api.get("/users/profile"),
  updateProfile: (data) => api.patch("/users/profile", data),
  changePassword: (data) => api.patch("/users/change-password", data),
  deactivateAccount: (password) => api.delete("/users/account", { data: { password } }),

  getAddresses: () => api.get("/users/addresses"),
  addAddress: (data) => api.post("/users/addresses", data),
  updateAddress: (id, data) => api.patch(`/users/addresses/${id}`, data),
  deleteAddress: (id) => api.delete(`/users/addresses/${id}`),
  setDefaultAddress: (id) => api.patch(`/users/addresses/${id}/set-default`),
};
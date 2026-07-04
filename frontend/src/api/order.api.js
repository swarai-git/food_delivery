// ============================================================
// src/api/order.api.js
// ============================================================
import api from "./axiosInstance";

export const orderApi = {
  placeOrder: (data) => api.post("/orders", data),
  getHistory: (params) => api.get("/orders", { params }),
  getById: (id) => api.get(`/orders/${id}`),
  cancel: (id) => api.patch(`/orders/${id}/cancel`),
  updateStatus: (id, status) => api.patch(`/orders/${id}/status`, { status }),
};
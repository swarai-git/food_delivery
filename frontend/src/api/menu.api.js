// ============================================================
// src/api/menu.api.js
// ============================================================
import api from "./axiosInstance";

export const menuApi = {
  getMenu: (restaurantId) => api.get(`/restaurants/${restaurantId}/menu`),
  addItem: (restaurantId, data) => api.post(`/restaurants/${restaurantId}/menu`, data),
  updateItem: (restaurantId, menuItemId, data) =>
    api.patch(`/restaurants/${restaurantId}/menu/${menuItemId}`, data),
  deleteItem: (restaurantId, menuItemId) =>
    api.delete(`/restaurants/${restaurantId}/menu/${menuItemId}`),
};
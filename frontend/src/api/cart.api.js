// ============================================================
// src/api/cart.api.js
// ============================================================
import api from "./axiosInstance";

export const cartApi = {
  getCart: () => api.get("/cart"),
  addItem: (menuItemId, quantity = 1) => api.post("/cart/items", { menuItemId, quantity }),
  updateItem: (menuItemId, quantity) => api.patch("/cart/items", { menuItemId, quantity }),
  clearCart: () => api.delete("/cart"),
};
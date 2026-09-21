
// src/api/restaurant.api.js
import api from "./axiosInstance";

export const restaurantApi = {
  list: (params) => api.get("/restaurants", { params }),
  getById: (id) => api.get(`/restaurants/${id}`),
  create: (data) => api.post("/restaurants", data),
  apply: (data) => api.post("/restaurants/apply", data),
  update: (id, data) => api.patch(`/restaurants/${id}`, data),
  toggleStatus: (id) => api.patch(`/restaurants/${id}/toggle-status`),
  getMyRestaurants: () => api.get("/restaurants/owner/my-restaurants"),
  getOwnerAnalytics: (restaurantId, range = "7d") => 
    api.get(`/restaurants/owner/restaurants/${restaurantId}/analytics`, { params: { range } }),
};
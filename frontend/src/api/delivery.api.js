

import api from "./axiosInstance";

export const deliveryApi = {
  // Agent
  getMyOrders:        ()           => api.get("/delivery/my-orders"),
  getMyProfile:       ()           => api.get("/delivery/profile"),
  updateAvailability: (status)     => api.patch("/delivery/availability", { status }),
  markDelivered:      (orderId)    => api.post(`/delivery/orders/${orderId}/deliver`),

  // Customer
  getTrackingInfo:    (orderId)    => api.get(`/delivery/track/${orderId}`),
  getLocationHistory: (orderId)    => api.get(`/delivery/track/${orderId}/history`),

  // Admin
  assignAgent:        (orderId, agentId) => api.post("/delivery/assign", { orderId, agentId }),
  getAvailableAgents: ()           => api.get("/delivery/agents/available"),

pickupOrder:  (orderId) => api.post(`/orders/${orderId}/pickup`),
deliverOrder: (orderId) => api.post(`/orders/${orderId}/deliver`),
};

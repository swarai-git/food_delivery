// src/api/payment.api.js
import api from "./axiosInstance";

export const paymentApi = {
  createOrder:     (orderId) => api.post("/payments/create-order", { orderId }),
  verifyPayment:   (data)    => api.post("/payments/verify", data),
  initiateRefund:  (orderId) => api.post("/payments/refund", { orderId }),
  getStatus:       (orderId) => api.get(`/payments/status/${orderId}`),
};
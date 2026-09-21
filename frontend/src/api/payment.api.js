import api from "./axiosInstance";

// Pass token explicitly to bypass interceptor refresh race condition
export const createRazorpayOrder = async (orderId, token = null) => {
  const config = token
    ? { headers: { Authorization: `Bearer ${token}` } }
    : {};
  const { data } = await api.post("/payments/create-order", { orderId }, config);
  return data.data;
};

export const verifyPayment = async ({ razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId }, token = null) => {
  const config = token
    ? { headers: { Authorization: `Bearer ${token}` } }
    : {};
  const { data } = await api.post("/payments/verify", {
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
    orderId,
  }, config);
  return data.data;
};

export const getPaymentHistory = async ({ page = 1, limit = 10 } = {}) => {
  const { data } = await api.get("/payments/history", { params: { page, limit } });
  return data.data;
};

export const getPaymentByOrderId = async (orderId) => {
  const { data } = await api.get(`/payments/order/${orderId}`);
  return data.data;
};
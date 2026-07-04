// src/hooks/usePayment.js
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { paymentApi } from "../api/payment.api";

export const useCreatePaymentOrder = () => {
  return useMutation({
    mutationFn: (orderId) => paymentApi.createOrder(orderId).then((r) => r.data.data),
    onError: (err) => toast.error(err.response?.data?.message || "Failed to initiate payment."),
  });
};

export const useVerifyPayment = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data) => paymentApi.verifyPayment(data).then((r) => r.data.data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["order", data.orderId] });
      toast.success("🎉 Payment successful! Order confirmed.");
      navigate(`/orders/${data.orderId}`);
    },
    onError: (err) => toast.error(err.response?.data?.message || "Payment verification failed."),
  });
};

export const useInitiateRefund = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId) => paymentApi.initiateRefund(orderId).then((r) => r.data.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Refund initiated successfully.");
    },
    onError: (err) => toast.error(err.response?.data?.message || "Refund failed."),
  });
};

export const usePaymentStatus = (orderId) => {
  return useQuery({
    queryKey: ["paymentStatus", orderId],
    queryFn: () => paymentApi.getStatus(orderId).then((r) => r.data.data),
    enabled: !!orderId,
  });
};
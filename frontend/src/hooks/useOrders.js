// ============================================================
// src/hooks/useOrders.js
// ============================================================

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { orderApi } from "../api/order.api";
import useCartStore from "../store/cartStore";

export const useOrders = (params) => {
  return useQuery({
    queryKey: ["orders", params],
    queryFn: () => orderApi.getHistory(params).then((r) => r.data.data),
  });
};

export const useOrder = (id) => {
  return useQuery({
    queryKey: ["order", id],
    queryFn: () => orderApi.getById(id).then((r) => r.data.data.order),
    enabled: !!id,
  });
};

export const usePlaceOrder = () => {
  const queryClient = useQueryClient();
  const { clearCart } = useCartStore();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: orderApi.placeOrder,
    onSuccess: ({ data }) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      clearCart();
      toast.success("Order placed successfully! 🎉");
      navigate(`/orders/${data.data.order.id}`);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to place order.");
    },
  });
};

export const useCancelOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => orderApi.cancel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Order cancelled.");
    },
    onError: (err) => toast.error(err.response?.data?.message || "Cannot cancel order."),
  });
};

export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }) => orderApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Order status updated.");
    },
  });
};
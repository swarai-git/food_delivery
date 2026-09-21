
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { orderApi } from "../api/order.api";
import api from "../api/axiosInstance";

export const useOrders = (params) => {
  return useQuery({
    queryKey: ["orders", params],
    queryFn:  () => orderApi.getHistory(params).then((r) => r.data.data),
  });
};

export const useOrder = (id) => {
  return useQuery({
    queryKey: ["order", id],
    queryFn:  () => orderApi.getById(id).then((r) => r.data.data.order),
    enabled:  !!id,
  });
};

export const usePlaceOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: orderApi.placeOrder,
    onSuccess: () => {
      
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["cart"] });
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
    onError: (err) =>
      toast.error(err.response?.data?.message || "Cannot cancel order."),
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

// Get all orders for owner's restaurant(s)
export const useRestaurantOrders = (params = {}) =>
  useQuery({
    queryKey:        ["restaurantOrders", params],
    queryFn:         () => api.get("/orders/restaurant", { params }).then((r) => r.data.data),
    staleTime:       10000,
  });

// Update order status (owner)
export const useOwnerUpdateOrderStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId, endpoint }) =>
     api.post(`/orders/${orderId}/${endpoint}`),
    onSuccess: (_, { status }) => {
      queryClient.invalidateQueries({ queryKey: ["restaurantOrders"] });
      const messages = {
        CONFIRMED:        "Order accepted!",
        PREPARING:        "Cooking started",
        READY_FOR_PICKUP: "Order ready for pickup",
        REJECTED:         "Order rejected.",
      };
      toast.success(messages[status] ?? "Status updated.");
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || "Failed to update status."),
  });
};


export const usePendingOrdersCount = () =>
  useQuery({
    queryKey:        ["pendingOrdersCount"],
    queryFn:         () =>
      api.get("/orders/restaurant", { params: { status: "PENDING", limit: 1 } })
         .then((r) => r.data.data.pagination?.total ?? 0),
  });

export const useDownloadInvoice = () => {
  return useMutation({
    mutationFn: async (orderId) => {
      const response = await api.get(`/orders/${orderId}/invoice`);
      return response;
    },
    onSuccess: (response) => {
      if (response.status === 202) {
        toast.success("Invoice is being generated. Please wait a moment and try again.", {
          duration: 4000
        });
      } else if (response.status === 200 && response.data?.data?.pdfUrl) {
        window.open(response.data.data.pdfUrl, "_blank");
      }
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to fetch invoice.");
    },
  });
};
// ============================================================
// src/hooks/useDelivery.js
// ============================================================

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { deliveryApi } from "../api/delivery.api";

export const useAgentOrders = () =>
  useQuery({
    queryKey: ["agentOrders"],
    queryFn:  () => deliveryApi.getMyOrders().then((r) => r.data.data),
  });

export const useAgentProfile = () =>
  useQuery({
    queryKey: ["agentProfile"],
    queryFn:  () => deliveryApi.getMyProfile().then((r) => r.data.data),
  });

export const useTrackingInfo = (orderId) =>
  useQuery({
    queryKey: ["tracking", orderId],
    queryFn:  () => deliveryApi.getTrackingInfo(orderId).then((r) => r.data.data),
    enabled:  !!orderId,
    refetchInterval: 10000,
  });

export const useAvailableAgents = () =>
  useQuery({
    queryKey: ["availableAgents"],
    queryFn:  () => deliveryApi.getAvailableAgents().then((r) => r.data.data),
  });

export const useUpdateAvailability = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status) => deliveryApi.updateAvailability(status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agentProfile"] });
      toast.success("Availability updated.");
    },
  });
};

export const useMarkDelivered = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId) => deliveryApi.markDelivered(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agentOrders"] });
      toast.success("Order marked as delivered! ✅");
    },
    onError: (err) => toast.error(err.response?.data?.message || "Failed to mark delivered."),
  });
};

export const useAssignAgent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId, agentId }) => deliveryApi.assignAgent(orderId, agentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["availableAgents"] });
      toast.success("Delivery agent assigned.");
    },
    onError: (err) => toast.error(err.response?.data?.message || "Failed to assign agent."),
  });
};


export const usePickupOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId) => deliveryApi.pickupOrder(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agentOrders"] });
      toast.success("Order picked up! Start delivery. 🛵");
    },
    onError: (err) => toast.error(err.response?.data?.message || "Failed to pickup order."),
  });
};

export const useDeliverOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId) => deliveryApi.deliverOrder(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agentOrders"] });
      toast.success("Order delivered! ✅");
    },
    onError: (err) => toast.error(err.response?.data?.message || "Failed to mark delivered."),
  });
};
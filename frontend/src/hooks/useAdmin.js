// src/hooks/useAdmin.js
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { adminApi } from "../api/admin.api";

export const useAdminStats = () =>
  useQuery({
    queryKey: ["adminStats"],
    queryFn: () => adminApi.getStats().then((r) => r.data.data.stats),
    staleTime: 60 * 1000,
  });

export const useAdminRestaurants = (params) =>
  useQuery({
    queryKey: ["adminRestaurants", params],
    queryFn: () => adminApi.getAllRestaurants(params).then((r) => r.data.data),
  });

export const useAdminPendingRestaurants = (params) =>
  useQuery({
    queryKey: ["adminPendingRestaurants", params],
    queryFn: () => adminApi.getPendingRestaurants(params).then((r) => r.data.data),
  });

export const useApproveRestaurant = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action, reason }) =>
      adminApi.approveRestaurant(id, action, reason),
    onSuccess: (_, { action }) => {
      queryClient.invalidateQueries({ queryKey: ["adminRestaurants"] });
      queryClient.invalidateQueries({ queryKey: ["adminPendingRestaurants"] });
      queryClient.invalidateQueries({ queryKey: ["adminStats"] });
      toast.success(action === "approve" ? "Restaurant approved!" : "Restaurant rejected.");
    },
    onError: (err) => toast.error(err.response?.data?.message || "Action failed."),
  });
};

export const useAdminUsers = (params) =>
  useQuery({
    queryKey: ["adminUsers", params],
    queryFn: () => adminApi.getAllUsers(params).then((r) => r.data.data),
     staleTime: 30 * 1000,
    keepPreviousData: true,
  });

export const useToggleUserStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => adminApi.toggleUserStatus(id),
    onSuccess: ({ data }) => {
      queryClient.invalidateQueries({ queryKey: ["adminUsers"] });
      queryClient.invalidateQueries({ queryKey: ["adminStats"] });
      toast.success(data.message);
    },
    onError: (err) => toast.error(err.response?.data?.message || "Action failed."),
  });
};

export const useAdminOrders = (params) =>
  useQuery({
    queryKey: ["adminOrders", params],
    queryFn: () => adminApi.getAllOrders(params).then((r) => r.data.data),
  });

export const useAdminAnalytics = (range) =>
  useQuery({
    queryKey: ["adminAnalytics", range],
    queryFn: () => adminApi.getAnalytics(range).then((r) => r.data.data),
    staleTime: 60 * 1000,
  });
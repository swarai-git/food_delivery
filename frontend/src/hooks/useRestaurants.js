// ============================================================
// src/hooks/useRestaurants.js
// ============================================================

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { restaurantApi } from "../api/restaurant.api";
import { menuApi } from "../api/menu.api";

export const useRestaurants = (params) => {
  return useQuery({
    queryKey: ["restaurants", params],
    queryFn: () => restaurantApi.list(params).then((r) => r.data.data),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

export const useRestaurant = (id) => {
  return useQuery({
    queryKey: ["restaurant", id],
    queryFn: () => restaurantApi.getById(id).then((r) => r.data.data.restaurant),
    enabled: !!id,
    staleTime: 2 * 60 * 1000,
  });
};

export const useMyRestaurants = () => {
  return useQuery({
    queryKey: ["myRestaurants"],
    queryFn: () => restaurantApi.getMyRestaurants().then((r) => r.data.data.restaurants),
  });
};

export const useOwnerAnalytics = (restaurantId, range) => {
  return useQuery({
    queryKey: ["ownerAnalytics", restaurantId, range],
    queryFn: () => restaurantApi.getOwnerAnalytics(restaurantId, range).then((r) => r.data.data),
    enabled: !!restaurantId,
    staleTime: 60 * 1000,
  });
};

export const useMenu = (restaurantId) => {
  return useQuery({
    queryKey: ["menu", restaurantId],
    queryFn: () => menuApi.getMenu(restaurantId).then((r) => r.data.data.menu),
    enabled: !!restaurantId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useAddMenuItem = (restaurantId) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => menuApi.addItem(restaurantId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["menu", restaurantId] });
      toast.success("Menu item added.");
    },
    onError: (err) => toast.error(err.response?.data?.message || "Failed to add item."),
  });
};

export const useUpdateMenuItem = (restaurantId) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ menuItemId, data }) => menuApi.updateItem(restaurantId, menuItemId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["menu", restaurantId] });
      toast.success("Menu item updated.");
    },
  });
};

export const useDeleteMenuItem = (restaurantId) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (menuItemId) => menuApi.deleteItem(restaurantId, menuItemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["menu", restaurantId] });
      toast.success("Item removed from menu.");
    },
  });
};

export const useToggleRestaurantStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => restaurantApi.toggleStatus(id),
    onSuccess: ({ data }) => {
      queryClient.invalidateQueries({ queryKey: ["myRestaurants"] });
      toast.success(data.message);
    },
  });
};

export const useUpdateRestaurant = (restaurantId) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => restaurantApi.update(restaurantId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myRestaurants"] });
      queryClient.invalidateQueries({ queryKey: ["restaurant", restaurantId] });
      toast.success("Restaurant updated.");
    },
    onError: (err) => toast.error(err.response?.data?.message || "Failed to update restaurant."),
  });
};

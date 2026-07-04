// src/hooks/useOwnerOrders.js
// ============================================================
// Fetches orders for a specific restaurant (owner view)
// and exposes mutation to update order status.
// ============================================================

import { useQuery } from "@tanstack/react-query";
import { useUpdateOrderStatus } from "./useOrders";
import api from "../api/axiosInstance";

export const useRestaurantOrders = (restaurantId, params = {}) => {
  return useQuery({
    queryKey: ["restaurantOrders", restaurantId, params],
    queryFn: () =>
      api
        .get("/orders", { params: { ...params, restaurantId } })
        .then((r) => r.data.data),
    enabled: !!restaurantId,
    refetchInterval: 30000, // Auto-refresh every 30s for live orders
  });
};

export { useUpdateOrderStatus };
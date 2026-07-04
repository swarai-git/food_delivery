// ============================================================
// src/hooks/useCart.js
// ============================================================

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { cartApi } from "../api/cart.api";
import useAuthStore from "../store/authStore";
import useCartStore from "../store/cartStore";

export const useCart = () => {
  const { isAuthenticated } = useAuthStore();
  const { setCart } = useCartStore();

  return useQuery({
    queryKey: ["cart"],
    queryFn: async () => {
      const { data } = await cartApi.getCart();
      const result = data.data;
      setCart(result.cart, result.itemCount);
      return result;
    },
    enabled: isAuthenticated,
    staleTime: 30 * 1000,
  });
};

export const useAddToCart = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ menuItemId, quantity }) => cartApi.addItem(menuItemId, quantity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
    onError: (err) => {
      const msg = err.response?.data?.message || "Failed to add item.";
      toast.error(msg);
    },
  });
};

export const useUpdateCartItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ menuItemId, quantity }) => cartApi.updateItem(menuItemId, quantity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
    onError: (err) => toast.error(err.response?.data?.message || "Failed to update cart."),
  });
};

export const useClearCart = () => {
  const queryClient = useQueryClient();
  const { clearCart } = useCartStore();

  return useMutation({
    mutationFn: cartApi.clearCart,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      clearCart();
      toast.success("Cart cleared.");
    },
  });
};
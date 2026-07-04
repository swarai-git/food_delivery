// ============================================================
// src/store/cartStore.js
// ============================================================

import { create } from "zustand";

const useCartStore = create((set) => ({
  itemCount: 0,
  restaurantId: null,
  restaurantName: null,

  setCart: (cart, itemCount) =>
    set({
      itemCount,
      restaurantId: cart?.restaurantId || null,
    }),

  clearCart: () =>
    set({ itemCount: 0, restaurantId: null, restaurantName: null }),

  incrementCount: () =>
    set((state) => ({ itemCount: state.itemCount + 1 })),

  setItemCount: (count) => set({ itemCount: count }),
}));

export default useCartStore;
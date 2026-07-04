// ============================================================
// src/modules/cart/cart.service.js
// ============================================================
// KEY DESIGN DECISION: Cart enforces single-restaurant rule.
// If user tries to add from a different restaurant, we throw
// an error asking them to clear their cart first.
// This is the same UX as Zomato/Swiggy.
// ============================================================

import prisma from "../../config/database.js";
import AppError from "../../utils/AppError.js";

// ─── Get Cart ────────────────────────────────────────────────
export const getCart = async (userId) => {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      cartItems: {
        include: {
          menuItem: {
            select: {
              id: true,
              name: true,
              price: true,
              imageUrl: true,
              isAvailable: true,
              restaurantId: true,
            },
          },
        },
      },
    },
  });

  if (!cart) {
    return { cart: null, subtotal: 0, itemCount: 0 };
  }

  const subtotal = cart.cartItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  const itemCount = cart.cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  return { cart, subtotal, itemCount };
};

// ─── Add Item to Cart ─────────────────────────────────────────
export const addToCart = async (userId, menuItemId, quantity = 1) => {
  // 1. Verify menu item exists and is available
  const menuItem = await prisma.menuItem.findUnique({
    where: { id: menuItemId },
    include: { restaurant: { select: { id: true, isOpen: true } } },
  });

  if (!menuItem || !menuItem.isAvailable) {
    throw new AppError("This item is not available.", 400);
  }

  if (!menuItem.restaurant.isOpen) {
    throw new AppError("This restaurant is currently closed.", 400);
  }

  const restaurantId = menuItem.restaurantId;

  // 2. Check existing cart
  const existingCart = await prisma.cart.findUnique({
    where: { userId },
  });

  // 3. Enforce single-restaurant rule
  if (existingCart && existingCart.restaurantId !== restaurantId) {
    throw new AppError(
      "Your cart contains items from a different restaurant. Please clear your cart first.",
      409
    );
  }

  // 4. Upsert cart (create if doesn't exist)
  const cart = await prisma.cart.upsert({
    where: { userId },
    create: { userId, restaurantId },
    update: {},
  });

  // 5. Upsert cart item (update quantity if already in cart)
  const cartItem = await prisma.cartItem.upsert({
    where: { cartId_menuItemId: { cartId: cart.id, menuItemId } },
    create: {
      cartId: cart.id,
      menuItemId,
      quantity,
      unitPrice: menuItem.price, // Snapshot current price
    },
    update: {
      quantity: { increment: quantity },
    },
  });

  return cartItem;
};

// ─── Update Item Quantity ─────────────────────────────────────
export const updateCartItem = async (userId, menuItemId, quantity) => {
  const cart = await prisma.cart.findUnique({ where: { userId } });

  if (!cart) {
    throw new AppError("Cart not found.", 404);
  }

  if (quantity <= 0) {
    // Remove item if quantity is 0 or less
    await prisma.cartItem.delete({
      where: { cartId_menuItemId: { cartId: cart.id, menuItemId } },
    });
    return null;
  }

  return prisma.cartItem.update({
    where: { cartId_menuItemId: { cartId: cart.id, menuItemId } },
    data: { quantity },
  });
};

// ─── Clear Cart ───────────────────────────────────────────────
export const clearCart = async (userId) => {
  const cart = await prisma.cart.findUnique({ where: { userId } });

  if (!cart) return;

  await prisma.cart.delete({ where: { userId } });
};
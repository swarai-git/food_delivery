// ============================================================
// src/modules/menus/menu.service.js
// ============================================================

import prisma from "../../config/database.js";
import AppError from "../../utils/AppError.js";

// ─── Add Menu Item ────────────────────────────────────────────
export const addMenuItem = async (restaurantId, ownerId, data) => {
  // Verify restaurant ownership
  const restaurant = await prisma.restaurant.findFirst({
    where: { id: restaurantId, ownerId },
  });

  if (!restaurant) {
    throw new AppError("Restaurant not found or access denied.", 404);
  }

  return prisma.menuItem.create({
    data: { ...data, restaurantId },
  });
};

// ─── Get Menu by Restaurant ───────────────────────────────────
export const getMenuByRestaurant = async (restaurantId) => {
  const items = await prisma.menuItem.findMany({
    where: { restaurantId, isAvailable: true },
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }],
  });

  // Group by category for frontend rendering
  const grouped = items.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  return grouped;
};

// ─── Update Menu Item ─────────────────────────────────────────
export const updateMenuItem = async (menuItemId, restaurantId, ownerId, data) => {
  const menuItem = await prisma.menuItem.findFirst({
    where: {
      id: menuItemId,
      restaurantId,
      restaurant: { ownerId },
    },
  });

  if (!menuItem) {
    throw new AppError("Menu item not found or access denied.", 404);
  }

  return prisma.menuItem.update({
    where: { id: menuItemId },
    data,
  });
};

// ─── Delete Menu Item (soft delete via isAvailable) ──────────
export const deleteMenuItem = async (menuItemId, restaurantId, ownerId) => {
  const menuItem = await prisma.menuItem.findFirst({
    where: {
      id: menuItemId,
      restaurantId,
      restaurant: { ownerId },
    },
  });

  if (!menuItem) {
    throw new AppError("Menu item not found or access denied.", 404);
  }

  // Soft delete: mark unavailable instead of deleting
  // WHY: Hard delete breaks order history (orderItems reference menuItem)
  return prisma.menuItem.update({
    where: { id: menuItemId },
    data: { isAvailable: false },
  });
};
// ============================================================
// src/modules/restaurants/restaurant.service.js
// ============================================================

import prisma from "../../config/database.js";
import AppError from "../../utils/AppError.js";
import { PAGINATION } from "../../config/constants.js";
import { emitRestaurantStatusChange } from "../../utils/socketEmitter.js";

// ─── Create Restaurant ────────────────────────────────────────
export const createRestaurant = async (ownerId, data) => {
  const restaurant = await prisma.restaurant.create({
    data: {
      ...data,
      ownerId,
      isApproved: false, // Admin must approve before public listing
    },
  });

  return restaurant;
};

// ─── List Restaurants (public, with filters) ─────────────────
export const listRestaurants = async ({ city, cuisine, page, limit }) => {
  const pageNum = parseInt(page) || PAGINATION.DEFAULT_PAGE;
  const limitNum = Math.min(parseInt(limit) || PAGINATION.DEFAULT_LIMIT, PAGINATION.MAX_LIMIT);
  const skip = (pageNum - 1) * limitNum;

  const where = {
    isApproved: true,
    isOpen: true,
    ...(city && { city: { contains: city } }),
    ...(cuisine && { cuisineType: { contains: cuisine } }),
  };

  const [restaurants, total] = await prisma.$transaction([
    prisma.restaurant.findMany({
      where,
      skip,
      take: limitNum,
      select: {
        id: true,
        name: true,
        cuisineType: true,
        imageUrl: true,
        city: true,
        avgDeliveryTime: true,
        minOrderAmount: true,
        deliveryFee: true,
        rating: true,
        totalRatings: true,
      },
      orderBy: { rating: "desc" },
    }),
    prisma.restaurant.count({ where }),
  ]);

  return {
    restaurants,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    },
  };
};

// ─── Get Single Restaurant (public) ──────────────────────────
export const getRestaurantById = async (restaurantId) => {
  const restaurant = await prisma.restaurant.findFirst({
    where: {
      id: restaurantId,
      isApproved: true,
    },
    include: {
      menuItems: {
        where: { isAvailable: true },
        orderBy: [{ category: "asc" }, { sortOrder: "asc" }],
      },
    },
  });

  if (!restaurant) {
    throw new AppError("Restaurant not found.", 404);
  }

  return restaurant;
};

// ─── Update Restaurant (owner only) ──────────────────────────
export const updateRestaurant = async (restaurantId, ownerId, data) => {
  // Verify ownership
  const restaurant = await prisma.restaurant.findFirst({
    where: { id: restaurantId, ownerId },
  });

  if (!restaurant) {
    throw new AppError("Restaurant not found or you don't have permission.", 404);
  }

  return prisma.restaurant.update({
    where: { id: restaurantId },
    data,
  });
};

// ─── Toggle Open/Closed (owner only) ─────────────────────────
export const toggleRestaurantStatus = async (restaurantId, ownerId) => {
  const restaurant = await prisma.restaurant.findFirst({
    where: { id: restaurantId, ownerId },
  });

  if (!restaurant) {
    throw new AppError("Restaurant not found or you don't have permission.", 404);
  }

  const updated = await prisma.restaurant.update({
    where: { id: restaurantId },
    data: { isOpen: !restaurant.isOpen },
    select: { id: true, name: true, isOpen: true },
  });

  // Notify admin of status change in real-time
  emitRestaurantStatusChange(updated);

  return updated;
};

// ─── Get Owner's Restaurants ──────────────────────────────────
export const getOwnerRestaurants = async (ownerId) => {
  return prisma.restaurant.findMany({
    where: { ownerId },
    include: {
      _count: {
        select: { orders: true, menuItems: true },
      },
    },
  });
};
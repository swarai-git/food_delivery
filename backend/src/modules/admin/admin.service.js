// ============================================================
// src/modules/admin/admin.service.js
// ============================================================
// Admin-only operations:
//   - Restaurant approval / rejection
//   - User management (list, view, activate/deactivate)
//   - All orders with filters (status, restaurant, date range)
//   - Platform stats (users, orders, revenue, restaurants)
//
// DESIGN NOTES:
// - Stats use prisma.$transaction with parallel queries for
//   efficiency — all counts run simultaneously, not sequentially.
// - Revenue calculated only from DELIVERED orders (the only
//   state where payment is guaranteed complete).
// - Date range filtering on orders uses gte/lte on createdAt.
// - Admin cannot deactivate themselves (guard in service).
// - User search does a case-insensitive LIKE on name + email.
// ============================================================

import prisma from "../../config/database.js";
import AppError from "../../utils/AppError.js";
import { PAGINATION } from "../../config/constants.js";

// ─────────────────────────────────────────────────────────────
// RESTAURANT MANAGEMENT
// ─────────────────────────────────────────────────────────────

export const getPendingRestaurants = async ({ page, limit }) => {
  const pageNum = parseInt(page) || PAGINATION.DEFAULT_PAGE;
  const limitNum = Math.min(parseInt(limit) || PAGINATION.DEFAULT_LIMIT, PAGINATION.MAX_LIMIT);
  const skip = (pageNum - 1) * limitNum;

  const where = { isApproved: false };

  const [restaurants, total] = await prisma.$transaction([
    prisma.restaurant.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { createdAt: "asc" }, // Oldest pending first (FIFO review)
      include: {
        owner: {
          select: { id: true, name: true, email: true, phone: true },
        },
        _count: { select: { menuItems: true } },
      },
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

export const approveOrRejectRestaurant = async (restaurantId, { action, reason }) => {
  const restaurant = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
  });

  if (!restaurant) throw new AppError("Restaurant not found.", 404);

  if (restaurant.isApproved && action === "approve") {
    throw new AppError("Restaurant is already approved.", 400);
  }

  const updated = await prisma.restaurant.update({
    where: { id: restaurantId },
    data: { isApproved: action === "approve" },
    select: {
      id: true,
      name: true,
      isApproved: true,
      owner: { select: { id: true, name: true, email: true } },
    },
  });

  // Phase 3: trigger notification to owner here via RabbitMQ queue
  // queueService.publish("restaurant.approval", { restaurantId, action, reason, ownerEmail })

  return { restaurant: updated, action, reason };
};

export const getAllRestaurants = async ({ page, limit, isApproved }) => {
  const pageNum = parseInt(page) || PAGINATION.DEFAULT_PAGE;
  const limitNum = Math.min(parseInt(limit) || PAGINATION.DEFAULT_LIMIT, PAGINATION.MAX_LIMIT);
  const skip = (pageNum - 1) * limitNum;

  const where = {};
  if (isApproved !== undefined) {
    where.isApproved = isApproved === "true";
  }

  const [restaurants, total] = await prisma.$transaction([
    prisma.restaurant.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { createdAt: "desc" },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        _count: { select: { orders: true, menuItems: true } },
      },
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

// ─────────────────────────────────────────────────────────────
// USER MANAGEMENT
// ─────────────────────────────────────────────────────────────

export const getAllUsers = async ({ role, isActive, search, page, limit }) => {
  const pageNum = parseInt(page) || PAGINATION.DEFAULT_PAGE;
  const limitNum = Math.min(parseInt(limit) || PAGINATION.DEFAULT_LIMIT, PAGINATION.MAX_LIMIT);
  const skip = (pageNum - 1) * limitNum;

  const where = {};

  if (role) where.role = role;

  if (isActive !== undefined) {
    where.isActive = isActive === "true";
  }

  // Case-insensitive search across name and email
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { email: { contains: search } },
    ];
  }

  const [users, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
        _count: { select: { orders: true } },
      },
    }),
    prisma.user.count({ where }),
  ]);

  return {
    users,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    },
  };
};

export const getUserById = async (targetUserId) => {
  const user = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      addresses: true,
      ownedRestaurants: {
        select: { id: true, name: true, isApproved: true, isOpen: true },
      },
      _count: { select: { orders: true, reviews: true } },
    },
  });

  if (!user) throw new AppError("User not found.", 404);

  return user;
};

export const toggleUserStatus = async (adminId, targetUserId) => {
  // Prevent admin from deactivating themselves
  if (adminId === targetUserId) {
    throw new AppError("You cannot deactivate your own admin account.", 400);
  }

  const user = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: { id: true, name: true, isActive: true, role: true },
  });

  if (!user) throw new AppError("User not found.", 404);

  // Prevent deactivating other admins
  if (user.role === "ADMIN") {
    throw new AppError("Admin accounts cannot be deactivated this way.", 403);
  }

  const updated = await prisma.user.update({
    where: { id: targetUserId },
    data: {
      isActive: !user.isActive,
      // Revoke session when deactivating
      ...(!user.isActive === false && { refreshToken: null }),
    },
    select: { id: true, name: true, email: true, isActive: true },
  });

  return updated;
};

// ─────────────────────────────────────────────────────────────
// ORDER MANAGEMENT
// ─────────────────────────────────────────────────────────────

export const getAllOrders = async ({ status, restaurantId, from, to, page, limit }) => {
  const pageNum = parseInt(page) || PAGINATION.DEFAULT_PAGE;
  const limitNum = Math.min(parseInt(limit) || 20, 100);
  const skip = (pageNum - 1) * limitNum;

  const where = {};

  if (status) where.status = status;
  if (restaurantId) where.restaurantId = restaurantId;

  // Date range filter
  if (from || to) {
    where.createdAt = {};
    if (from) where.createdAt.gte = new Date(from);
    if (to) {
      // Set end of day for "to" date
      const toDate = new Date(to);
      toDate.setHours(23, 59, 59, 999);
      where.createdAt.lte = toDate;
    }
  }

  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { id: true, name: true, email: true } },
        restaurant: { select: { id: true, name: true } },
        payment: { select: { amount: true, status: true, method: true } },
        _count: { select: { orderItems: true } },
      },
    }),
    prisma.order.count({ where }),
  ]);

  return {
    orders,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    },
  };
};

// ─────────────────────────────────────────────────────────────
// PLATFORM STATS
// ─────────────────────────────────────────────────────────────

export const getPlatformStats = async () => {
  // Run all queries in parallel — much faster than sequential awaits
  const [
    totalUsers,
    activeUsers,
    totalRestaurants,
    approvedRestaurants,
    pendingRestaurants,
    totalOrders,
    deliveredOrders,
    cancelledOrders,
    revenueResult,
    recentOrders,
    topRestaurants,
    usersByRole,
  ] = await prisma.$transaction([

    // Users
    prisma.user.count(),
    prisma.user.count({ where: { isActive: true } }),

    // Restaurants
    prisma.restaurant.count(),
    prisma.restaurant.count({ where: { isApproved: true } }),
    prisma.restaurant.count({ where: { isApproved: false } }),

    // Orders
    prisma.order.count(),
    prisma.order.count({ where: { status: "DELIVERED" } }),
    prisma.order.count({ where: { status: "CANCELLED" } }),

    // Revenue from delivered orders only
    prisma.order.aggregate({
      where: { status: "DELIVERED" },
      _sum: { totalAmount: true },
      _avg: { totalAmount: true },
    }),

    // Last 5 orders for activity feed
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        status: true,
        totalAmount: true,
        createdAt: true,
        user: { select: { name: true } },
        restaurant: { select: { name: true } },
      },
    }),

    // Top 5 restaurants by order count
    prisma.restaurant.findMany({
      where: { isApproved: true },
      take: 5,
      orderBy: { orders: { _count: "desc" } },
      select: {
        id: true,
        name: true,
        city: true,
        rating: true,
        _count: { select: { orders: true } },
      },
    }),

    // User breakdown by role
    prisma.user.groupBy({
      by: ["role"],
      _count: { role: true },
    }),
  ]);

  return {
    users: {
      total: totalUsers,
      active: activeUsers,
      inactive: totalUsers - activeUsers,
      byRole: usersByRole.reduce((acc, item) => {
        acc[item.role] = item._count.role;
        return acc;
      }, {}),
    },
    restaurants: {
      total: totalRestaurants,
      approved: approvedRestaurants,
      pending: pendingRestaurants,
    },
    orders: {
      total: totalOrders,
      delivered: deliveredOrders,
      cancelled: cancelledOrders,
      completionRate:
        totalOrders > 0
          ? ((deliveredOrders / totalOrders) * 100).toFixed(1) + "%"
          : "0%",
    },
    revenue: {
      total: revenueResult._sum.totalAmount || 0,
      averageOrderValue: revenueResult._avg.totalAmount
        ? parseFloat(revenueResult._avg.totalAmount.toFixed(2))
        : 0,
    },
    recentOrders,
    topRestaurants,
  };
};
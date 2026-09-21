

import prisma from "../../config/database.js";
import AppError from "../../utils/AppError.js";
import { PAGINATION } from "../../config/constants.js";
import bcrypt from "bcryptjs"; 


// RESTAURANT MANAGEMENT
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
      orderBy: { createdAt: "asc" }, 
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
    include: { owner: true } 
  });

  if (!restaurant) throw new AppError("Restaurant not found.", 404);

  if (restaurant.isApproved && action === "approve") {
    throw new AppError("Restaurant is already approved.", 400);
  }

 
  const transactionOperations = [];

  const updateRestaurantOp = prisma.restaurant.update({
    where: { id: restaurantId },
    data: { isApproved: action === "approve" },
    select: {
      id: true,
      name: true,
      isApproved: true,
      owner: { select: { id: true, name: true, email: true } },
    },
  });

  transactionOperations.push(updateRestaurantOp);

 
  if (action === "approve" && restaurant.owner.role === "CUSTOMER") {
    const updateUserRoleOp = prisma.user.update({
      where: { id: restaurant.ownerId },
      data: { role: "RESTAURANT_OWNER" }
    });
    transactionOperations.push(updateUserRoleOp);
  }

  const [updated] = await prisma.$transaction(transactionOperations);

 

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


export const getAllUsers = async ({ role, isActive, search, page, limit }) => {
  const pageNum = parseInt(page) || PAGINATION.DEFAULT_PAGE;
  const limitNum = Math.min(parseInt(limit) || PAGINATION.DEFAULT_LIMIT, PAGINATION.MAX_LIMIT);
  const skip = (pageNum - 1) * limitNum;

  const where = {};

  if (role) where.role = role;

  if (isActive !== undefined) {
    where.isActive = isActive === "true";
  }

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

 
  if (user.role === "ADMIN") {
    throw new AppError("Admin accounts cannot be deactivated this way.", 403);
  }

  const updated = await prisma.user.update({
    where: { id: targetUserId },
    data: {
      isActive: !user.isActive,
      ...(!user.isActive === false && { refreshToken: null }),
    },
    select: { id: true, name: true, email: true, isActive: true },
  });

  return updated;
};

export const getAllOrders = async ({ status, restaurantId, from, to, page, limit }) => {
  const pageNum = parseInt(page) || PAGINATION.DEFAULT_PAGE;
  const limitNum = Math.min(parseInt(limit) || 20, 100);
  const skip = (pageNum - 1) * limitNum;

  const where = {};

  if (status) where.status = status;
  if (restaurantId) where.restaurantId = restaurantId;

  if (from || to) {
    where.createdAt = {};
    if (from) where.createdAt.gte = new Date(from);
    if (to) {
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

export const getPlatformStats = async () => {
  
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

// ─────────────────────────────────────────────────────────────
// ANALYTICS DASHBOARD
// ─────────────────────────────────────────────────────────────

export const getAnalytics = async ({ range }) => {
  // Determine date range (7d or 30d, default to 7d)
  const days = range === "30d" ? 30 : 7;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  startDate.setHours(0, 0, 0, 0);

  // 1. Fetch group counts by routingKey (efficient)
  const groupedCounts = await prisma.analyticsEvent.groupBy({
    by: ['routingKey'],
    where: {
      createdAt: { gte: startDate },
    },
    _count: {
      _all: true
    }
  });

  // 2. Separate Funnel Metrics
  const metrics = {
    totalOrdersPlaced: 0,
    paymentsCompleted: 0,
    ordersDelivered: 0,
  };

  groupedCounts.forEach((group) => {
    if (group.routingKey === "order.status.placed") metrics.totalOrdersPlaced = group._count._all;
    if (group.routingKey === "payment.status.paid") metrics.paymentsCompleted = group._count._all;
    if (group.routingKey === "order.status.delivered") metrics.ordersDelivered = group._count._all;
  });

  // Calculate percentages
  const paymentConversion = metrics.totalOrdersPlaced > 0 
    ? Math.round((metrics.paymentsCompleted / metrics.totalOrdersPlaced) * 100) 
    : 0;
  const deliveryCompletion = metrics.totalOrdersPlaced > 0
    ? Math.round((metrics.ordersDelivered / metrics.totalOrdersPlaced) * 100)
    : 0;

  metrics.paymentConversionPercentage = paymentConversion;
  metrics.deliveryCompletionPercentage = deliveryCompletion;

  // 3. Time-Series Trends
  // Prisma doesn't natively support easy DATE() grouping across all SQL dialects.
  // The most robust Prisma way without raw SQL is to fetch just the routingKey and createdAt fields,
  // which is much smaller than fetching the entire payload.
  const timelineData = await prisma.analyticsEvent.findMany({
    where: { createdAt: { gte: startDate } },
    select: { routingKey: true, createdAt: true },
    orderBy: { createdAt: "asc" }
  });

  const trendsMap = {};
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    trendsMap[dateStr] = {
      date: dateStr,
      placed: 0,
      paid: 0,
      delivered: 0,
    };
  }

  timelineData.forEach((event) => {
    const dateStr = event.createdAt.toISOString().split("T")[0];
    if (trendsMap[dateStr]) {
      if (event.routingKey === "order.status.placed") trendsMap[dateStr].placed++;
      if (event.routingKey === "payment.status.paid") trendsMap[dateStr].paid++;
      if (event.routingKey === "order.status.delivered") trendsMap[dateStr].delivered++;
    }
  });

  const trends = Object.values(trendsMap);

  // 4. 50 Most Recent Events (Audit Log) - fetch full payload only for these 50
  const recentEvents = await prisma.analyticsEvent.findMany({
    where: { createdAt: { gte: startDate } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return {
    metrics,
    trends,
    recentEvents,
  };
};


export const createUser = async ({ name, email, password, phone, role, createdBy }) => {

  const existing = await prisma.user.findUnique({
    where:  { email },
    select: { id: true },
  });

  if (existing) {
    throw new AppError("An account with this email already exists.", 409);
  }


  const saltRounds  = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 10;
  const passwordHash = await bcrypt.hash(password, saltRounds);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      phone,
      passwordHash,
      role, 
    },
    select: {
      id:        true,
      name:      true,
      email:     true,
      phone:     true,
      role:      true,
      createdAt: true,
    },
  });

  if (role === "DELIVERY_PARTNER") {
    await prisma.deliveryAgent.create({
      data: {
        userId:             user.id,
        availabilityStatus: "OFFLINE",
        vehicleType:        "MOTORCYCLE",
      },
    });
  }

  console.log(`[Admin] User created by ${createdBy}: ${email} (${role})`);

  return { user };
};
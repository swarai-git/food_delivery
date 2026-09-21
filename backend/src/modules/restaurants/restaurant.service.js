
import prisma from "../../config/database.js";
import AppError from "../../utils/AppError.js";
import { PAGINATION } from "../../config/constants.js";
import { emitRestaurantStatusChange } from "../../utils/socketEmitter.js";
import { uploadImage, deleteImage } from "../../utils/cloudinary.js";
import fs from "fs/promises";

export const createRestaurant = async (ownerId, data, file) => {
  let imageUrl = data.imageUrl || null;
  let imagePublicId = null;

  if (file) {
    const result = await uploadImage(file.path, "restaurants");
    imageUrl = result.url;
    imagePublicId = result.publicId;
    await fs.unlink(file.path).catch(() => {});
  }

  const restaurant = await prisma.restaurant.create({
    data: {
      ...data,
      ownerId,
      imageUrl,
      imagePublicId,
      isApproved: false, // Admin must approve before public listing
    },
  });

  return restaurant;
};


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


export const updateRestaurant = async (restaurantId, ownerId, data, file) => {
 
  const restaurant = await prisma.restaurant.findFirst({
    where: { id: restaurantId, ownerId },
  });

  if (!restaurant) {
    if (file) await fs.unlink(file.path).catch(() => {});
    throw new AppError("Restaurant not found or you don't have permission.", 404);
  }

  let updateData = { ...data };

  if (file) {
    // Upload new image
    const result = await uploadImage(file.path, "restaurants");
    updateData.imageUrl = result.url;
    updateData.imagePublicId = result.publicId;
    await fs.unlink(file.path).catch(() => {});

    // Delete old image from Cloudinary
    if (restaurant.imagePublicId) {
      await deleteImage(restaurant.imagePublicId);
    }
  }

  return prisma.restaurant.update({
    where: { id: restaurantId },
    data: updateData,
  });
};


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

  emitRestaurantStatusChange(updated);

  return updated;
};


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

// ─────────────────────────────────────────────────────────────
// OWNER ANALYTICS
// ─────────────────────────────────────────────────────────────

export const getOwnerAnalytics = async (ownerId, restaurantId, { range }) => {
  // Verify ownership
  const restaurant = await prisma.restaurant.findUnique({
    where: { id: restaurantId, ownerId },
    select: { id: true }
  });

  if (!restaurant) {
    throw new AppError("Restaurant not found or unauthorized.", 404);
  }

  // Determine date range
  const days = range === "30d" ? 30 : 7;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  startDate.setHours(0, 0, 0, 0);

  // Fetch all events for this restaurant in range
  // We use string_contains since Prisma JSON filtering doesn't support string_contains directly on JSON column. 
  const groupedCounts = await prisma.analyticsEvent.groupBy({
    by: ['routingKey'],
    where: {
      createdAt: { gte: startDate },
      payload: { string_contains: restaurantId }
    },
    _count: {
      _all: true
    }
  });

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

  const paymentConversion = metrics.totalOrdersPlaced > 0 
    ? Math.round((metrics.paymentsCompleted / metrics.totalOrdersPlaced) * 100) 
    : 0;
  const deliveryCompletion = metrics.totalOrdersPlaced > 0
    ? Math.round((metrics.ordersDelivered / metrics.totalOrdersPlaced) * 100)
    : 0;

  metrics.paymentConversionPercentage = paymentConversion;
  metrics.deliveryCompletionPercentage = deliveryCompletion;

  const timelineData = await prisma.analyticsEvent.findMany({
    where: { 
      createdAt: { gte: startDate },
      payload: { string_contains: restaurantId }
    },
    select: { routingKey: true, createdAt: true },
    orderBy: { createdAt: "asc" }
  });

  const trendsMap = {};
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    trendsMap[dateStr] = { date: dateStr, placed: 0, paid: 0, delivered: 0 };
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

  const recentEvents = await prisma.analyticsEvent.findMany({
    where: { 
      createdAt: { gte: startDate },
      payload: { string_contains: restaurantId }
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return { metrics, trends, recentEvents };
};
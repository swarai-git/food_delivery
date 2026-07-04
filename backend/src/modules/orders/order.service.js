// ============================================================
// src/modules/orders/order.service.js
// ============================================================
// KEY DESIGN DECISIONS:
// 1. Order placement uses a Prisma transaction — cart read,
//    order creation, cart clear all happen atomically.
//    If any step fails, the whole thing rolls back.
// 2. Order items snapshot name + price at order time.
//    This is critical: if a restaurant changes menu prices,
//    old orders should still show what the customer paid.
// ============================================================

import prisma from "../../config/database.js";
import AppError from "../../utils/AppError.js";
import { TAX_RATE } from "../../config/constants.js";
import { v4 as uuidv4 } from "uuid";
import { emitNewOrder, emitOrderStatusUpdate } from "../../utils/socketEmitter.js";

// ─── Place Order ─────────────────────────────────────────────
export const placeOrder = async (userId, { addressId, paymentMethod, specialInstructions }) => {
  // Run inside a transaction for atomicity
  return prisma.$transaction(async (tx) => {
    // 1. Get cart with all items
    const cart = await tx.cart.findUnique({
      where: { userId },
      include: {
        cartItems: {
          include: {
            menuItem: {
              include: {
                restaurant: true,
              },
            },
          },
        },
      },
    });

    if (!cart || cart.cartItems.length === 0) {
      throw new AppError("Your cart is empty.", 400);
    }

    // 2. Validate restaurant is still open
    const restaurant = cart.cartItems[0].menuItem.restaurant;

    if (!restaurant.isOpen) {
      throw new AppError("This restaurant is currently closed.", 400);
    }

    if (!restaurant.isApproved) {
      throw new AppError("This restaurant is not available for ordering.", 400);
    }

    // 3. Validate all items are still available
    const unavailableItems = cart.cartItems.filter(
      (item) => !item.menuItem.isAvailable
    );

    if (unavailableItems.length > 0) {
      const names = unavailableItems.map((i) => i.menuItem.name).join(", ");
      throw new AppError(
        `Some items are no longer available: ${names}. Please update your cart.`,
        400
      );
    }

    // 4. Get delivery address
    let deliveryAddressText;
    if (addressId) {
      const address = await tx.address.findFirst({
        where: { id: addressId, userId },
      });
      if (!address) throw new AppError("Delivery address not found.", 404);
      deliveryAddressText = `${address.line1}, ${address.city} - ${address.pincode}`;
    } else {
      throw new AppError("Delivery address is required.", 400);
    }

    // 5. Calculate amounts
    const subtotal = cart.cartItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );

    if (subtotal < restaurant.minOrderAmount) {
      throw new AppError(
        `Minimum order amount is ₹${restaurant.minOrderAmount}. Add more items.`,
        400
      );
    }

    const deliveryFee = restaurant.deliveryFee;
    const taxAmount = parseFloat((subtotal * TAX_RATE).toFixed(2));
    const totalAmount = parseFloat((subtotal + deliveryFee + taxAmount).toFixed(2));

    // 6. Create the order
    const order = await tx.order.create({
      data: {
        userId,
        restaurantId: cart.restaurantId,
        addressId,
        deliveryAddress: deliveryAddressText,
        status: "PENDING",
        paymentMethod: paymentMethod || "CASH_ON_DELIVERY",
        subtotal,
        deliveryFee,
        taxAmount,
        totalAmount,
        specialInstructions,
        // Create all order items in one shot
        orderItems: {
          create: cart.cartItems.map((item) => ({
            menuItemId: item.menuItemId,
            itemName: item.menuItem.name, // Snapshot
            itemPrice: item.unitPrice,    // Snapshot (cart price, not current)
            quantity: item.quantity,
          })),
        },
        // Create payment record
        payment: {
          create: {
            amount: totalAmount,
            status: "PENDING",
            method: paymentMethod || "CASH_ON_DELIVERY",
            idempotencyKey: uuidv4(), // Unique per order attempt
          },
        },
      },
      include: {
        orderItems: true,
        payment: true,
      },
    });

    // 7. Clear the cart
    await tx.cart.delete({ where: { userId } });

    return order;
  });

  // 8. Emit real-time event AFTER transaction commits
  // WHY OUTSIDE TRANSACTION: Socket emit is a side effect.
  // If emit fails, we don't want to roll back the order.
  // The order is successfully placed regardless of socket state.
  try {
    const orderWithDetails = await prisma.order.findUnique({
      where: { id: order.id },
      include: {
        user:       { select: { name: true } },
        restaurant: { select: { name: true } },
        orderItems: true,
      },
    });
    emitNewOrder(orderWithDetails);
  } catch (emitErr) {
    console.error("Socket emit failed after order place:", emitErr.message);
  }

  return order;
};

// ─── Get Order History ────────────────────────────────────────
export const getOrderHistory = async (userId, { page, limit }) => {
  const pageNum = parseInt(page) || 1;
  const limitNum = Math.min(parseInt(limit) || 10, 50);
  const skip = (pageNum - 1) * limitNum;

  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      where: { userId },
      skip,
      take: limitNum,
      orderBy: { createdAt: "desc" },
      include: {
        orderItems: true,
        restaurant: {
          select: { id: true, name: true, imageUrl: true },
        },
      },
    }),
    prisma.order.count({ where: { userId } }),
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

// ─── Get Single Order ─────────────────────────────────────────
export const getOrderById = async (orderId, userId) => {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: {
      orderItems: {
        include: {
          menuItem: { select: { imageUrl: true } },
        },
      },
      restaurant: {
        select: { id: true, name: true, imageUrl: true, phone: true },
      },
      address: true,
      payment: true,
    },
  });

  if (!order) {
    throw new AppError("Order not found.", 404);
  }

  return order;
};

// ─── Cancel Order ─────────────────────────────────────────────
export const cancelOrder = async (orderId, userId) => {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
  });

  if (!order) {
    throw new AppError("Order not found.", 404);
  }

  // Only allow cancellation if order hasn't started preparation
  const cancellableStatuses = ["PENDING", "CONFIRMED"];

  if (!cancellableStatuses.includes(order.status)) {
    throw new AppError(
      `Order cannot be cancelled. Current status: ${order.status}`,
      400
    );
  }

  const cancelledOrder = await prisma.order.update({
    where: { id: orderId },
    data: {
      status: "CANCELLED",
      cancelledAt: new Date(),
    },
  });

  // Emit real-time cancellation event
  emitOrderStatusUpdate(cancelledOrder);

  return cancelledOrder;
};

// ─── Update Order Status (Restaurant Owner) ───────────────────
export const updateOrderStatus = async (orderId, ownerId, newStatus) => {
  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
      restaurant: { ownerId },
    },
  });

  if (!order) {
    throw new AppError("Order not found or access denied.", 404);
  }

  const statusData = { status: newStatus };

  if (newStatus === "CONFIRMED") statusData.confirmedAt = new Date();
  if (newStatus === "DELIVERED") statusData.deliveredAt = new Date();

  const updatedOrder = await prisma.order.update({
    where: { id: orderId },
    data: statusData,
  });

  // Emit real-time status update to customer + admin
  emitOrderStatusUpdate(updatedOrder);

  return updatedOrder;
};
// ============================================================
// src/utils/socketEmitter.js — Event Emission Helpers
// ============================================================
// WHY: Instead of calling getIO().to(...).emit(...) everywhere,
// these helpers encode WHO receives WHAT event.
// Services just call emitOrderStatusUpdate(order) and the
// correct rooms get the correct payload automatically.
// ============================================================

import { getIO } from "../config/socket.js";
import { SOCKET_EVENTS } from "../config/socketEvents.js";

// ─── Order placed (new order) ─────────────────────────────────
// Notify: restaurant owner + admin
export const emitNewOrder = (order) => {
  try {
    const io = getIO();

    const payload = {
      orderId:        order.id,
      restaurantId:   order.restaurantId,
      restaurantName: order.restaurant?.name,
      customerId:     order.userId,
      customerName:   order.user?.name,
      totalAmount:    order.totalAmount,
      itemCount:      order.orderItems?.length || 0,
      status:         order.status,
      createdAt:      order.createdAt,
    };

    // Notify restaurant owner room
    io.to(`restaurant:${order.restaurantId}`).emit(SOCKET_EVENTS.ORDER_NEW, payload);

    // Notify admin room
    io.to("admin").emit(SOCKET_EVENTS.ORDER_NEW, payload);

    console.log(`📡 Emitted ORDER_NEW to restaurant:${order.restaurantId}`);
  } catch (err) {
    // Socket errors must NEVER break the main flow
    console.error("Socket emit error (emitNewOrder):", err.message);
  }
};

// ─── Order status updated ─────────────────────────────────────
// Notify: customer (personal room) + specific order room + admin
export const emitOrderStatusUpdate = (order) => {
  try {
    const io = getIO();

    const payload = {
      orderId:        order.id,
      restaurantId:   order.restaurantId,
      status:         order.status,
      updatedAt:      order.updatedAt,
      confirmedAt:    order.confirmedAt,
      deliveredAt:    order.deliveredAt,
      cancelledAt:    order.cancelledAt,
    };

    // Notify the customer directly
    io.to(`user:${order.userId}`).emit(SOCKET_EVENTS.ORDER_STATUS_UPDATED, payload);

    // Notify anyone watching this specific order (order tracking page)
    io.to(`order:${order.id}`).emit(SOCKET_EVENTS.ORDER_STATUS_UPDATED, payload);

    // Notify admin
    io.to("admin").emit(SOCKET_EVENTS.ORDER_STATUS_UPDATED, payload);

    // Emit specific convenience events for toast notifications
    if (order.status === "CONFIRMED") {
      io.to(`user:${order.userId}`).emit(SOCKET_EVENTS.ORDER_CONFIRMED, payload);
    }
    if (order.status === "REJECTED") {
      io.to(`user:${order.userId}`).emit(SOCKET_EVENTS.ORDER_REJECTED, payload);
    }
    if (order.status === "OUT_FOR_DELIVERY") {
      io.to(`user:${order.userId}`).emit(SOCKET_EVENTS.ORDER_OUT_FOR_DELIVERY, payload);
    }
    if (order.status === "DELIVERED") {
      io.to(`user:${order.userId}`).emit(SOCKET_EVENTS.ORDER_DELIVERED, payload);
      io.to(`restaurant:${order.restaurantId}`).emit(SOCKET_EVENTS.ORDER_DELIVERED, payload);
    }
    if (order.status === "CANCELLED") {
      io.to(`restaurant:${order.restaurantId}`).emit(SOCKET_EVENTS.ORDER_CANCELLED, payload);
      io.to("admin").emit(SOCKET_EVENTS.ORDER_CANCELLED, payload);
    }

    console.log(`📡 Emitted ORDER_STATUS_UPDATED: ${order.id} → ${order.status}`);
  } catch (err) {
    console.error("Socket emit error (emitOrderStatusUpdate):", err.message);
  }
};

// ─── Restaurant status changed ────────────────────────────────
export const emitRestaurantStatusChange = (restaurant) => {
  try {
    const io = getIO();
    io.to("admin").emit(SOCKET_EVENTS.RESTAURANT_STATUS_CHANGED, {
      restaurantId: restaurant.id,
      name:         restaurant.name,
      isOpen:       restaurant.isOpen,
    });
  } catch (err) {
    console.error("Socket emit error (emitRestaurantStatusChange):", err.message);
  }
};
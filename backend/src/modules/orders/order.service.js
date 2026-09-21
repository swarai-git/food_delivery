
import prisma   from "../../config/database.js";
import AppError from "../../utils/AppError.js";
import { TAX_RATE } from "../../config/constants.js";
import { v4 as uuidv4 } from "uuid";
import { assignDeliveryAgent, dispatchUnassignedOrders } from "../delivery/dispatch.service.js";
import { ORDER_STATUS } from "../../config/orderStatus.js";
import { emitOrderStatusUpdate } from "../../utils/socketEmitter.js";
import { publishEvent } from "../../config/rabbitmq.js";
import { reserveInventory, releaseInventory } from "../../utils/inventory.js";

const VALID_TRANSITIONS = {
  PENDING:          ["CONFIRMED", "REJECTED", "CANCELLED"],
  CONFIRMED:        ["PREPARING", "CANCELLED"],
  PREPARING:        ["READY_FOR_PICKUP"],
  READY_FOR_PICKUP: ["OUT_FOR_DELIVERY"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED:        [],
  CANCELLED:        [],
  REJECTED:         [],
};

const validateTransition = (currentStatus, newStatus) => {
  const allowed = VALID_TRANSITIONS[currentStatus] ?? [];
  if (!allowed.includes(newStatus)) {
    throw new AppError(
      `Invalid transition: ${currentStatus} → ${newStatus}. ` +
      `Allowed: ${allowed.join(", ") || "none"}`,
      400
    );
  }
};

export const placeOrder = async (userId, { addressId, paymentMethod, specialInstructions }) => {
  const orderSessionId = uuidv4(); // Unique session for this checkout

  // Pre-transaction Redis Reservation
  const cartForReservation = await prisma.cart.findUnique({
    where: { userId },
    include: { cartItems: true }
  });
  if (!cartForReservation || cartForReservation.cartItems.length === 0) {
    throw new AppError("Your cart is empty.", 400);
  }
  
  try {
    await reserveInventory(orderSessionId, cartForReservation.cartItems, prisma);
  } catch (error) {
    await releaseInventory(orderSessionId, cartForReservation.cartItems);
    throw error;
  }


  const validMethods = ["CASH_ON_DELIVERY", "ONLINE"];
  const resolvedMethod = paymentMethod && validMethods.includes(paymentMethod)
    ? paymentMethod
    : "CASH_ON_DELIVERY";

  let order;

  order = await prisma.$transaction(async (tx) => {

    const cart = await tx.cart.findUnique({
      where:   { userId },
      include: {
        cartItems: {
          include: {
            menuItem: {
              include: { restaurant: true },
            },
          },
        },
      },
    });

    if (!cart || cart.cartItems.length === 0) {
      throw new AppError("Your cart is empty.", 400);
    }

    const restaurant = cart.cartItems[0].menuItem.restaurant;

    if (!restaurant.isOpen) {
      throw new AppError("This restaurant is currently closed.", 400);
    }
    if (!restaurant.isApproved) {
      throw new AppError("This restaurant is not available for ordering.", 400);
    }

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

    const subtotal = cart.cartItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );

    const deliveryFee = restaurant.deliveryFee;
    const taxAmount   = parseFloat((subtotal * TAX_RATE).toFixed(2));
    const totalAmount = parseFloat((subtotal + deliveryFee + taxAmount).toFixed(2));

    const newOrder = await tx.order.create({
      data: {
        userId,
        restaurantId:    cart.restaurantId,
        addressId,
        deliveryAddress: deliveryAddressText,
        status:          "PENDING",
        paymentMethod:   resolvedMethod,
        subtotal,
        deliveryFee,
        taxAmount,
        totalAmount,
        specialInstructions,
        orderItems: {
          create: cart.cartItems.map((item) => ({
            menuItemId: item.menuItemId,
            itemName:   item.menuItem.name,
            itemPrice:  item.unitPrice,
            quantity:   item.quantity,
          })),
        },
        payment: {
          create: {
            amount:         totalAmount,
            currency:       "INR",
            status:         "PENDING",
            method:         resolvedMethod,
            idempotencyKey: uuidv4(),
          },
        },
      },
      include: {
        orderItems: true,
        payment:    true,
      },
    });

    await tx.cart.delete({ where: { userId } });

    return newOrder;
  });

  try {
    const orderWithDetails = await prisma.order.findUnique({
      where:   { id: order.id },
      include: {
        user:       { select: { name: true } },
        restaurant: { select: { name: true } },
        orderItems: true,
      },
    });

    publishEvent("order.status.placed", {
      eventId: uuidv4(),
      eventType: "ORDER_PLACED",
      source: "order-service",
      data: {
        orderId: orderWithDetails.id,
        userId: orderWithDetails.userId,
        restaurantId: orderWithDetails.restaurantId,
        restaurantName: orderWithDetails.restaurant?.name,
        totalAmount: orderWithDetails.totalAmount,
      },
      timestamp: new Date().toISOString(),
    }).catch((err) => console.error("Failed to publish ORDER_PLACED event:", err));

  } catch (emitErr) {
    console.error("Socket emit failed after order place:", emitErr.message);
  }

  return order;
};

// ─────────────────────────────────────────────────────────────
// GET ORDER HISTORY
// ─────────────────────────────────────────────────────────────
export const getOrderHistory = async (userId, { page, limit }) => {
  const pageNum  = parseInt(page)  || 1;
  const limitNum = Math.min(parseInt(limit) || 10, 50);
  const skip     = (pageNum - 1) * limitNum;

  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      where:   { userId },
      skip,
      take:    limitNum,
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
      page:       pageNum,
      limit:      limitNum,
      totalPages: Math.ceil(total / limitNum),
    },
  };
};

// ─────────────────────────────────────────────────────────────
// GET SINGLE ORDER
// ─────────────────────────────────────────────────────────────
export const getOrderById = async (orderId, userId, role = "CUSTOMER") => {
  const where = role === "ADMIN"
    ? { id: orderId }
    : role === "RESTAURANT_OWNER"
    ? { id: orderId, OR: [{ restaurant: { ownerId: userId } }, { userId }] }
    : role === "DELIVERY_PARTNER"
    ? { id: orderId, OR: [{ deliveryAgent: { userId } }, { userId }] }
    : { id: orderId, userId };

  const order = await prisma.order.findFirst({
    where,
    include: {
      orderItems: {
        include: {
          menuItem: { select: { imageUrl: true } },
        },
      },
      restaurant: {
        select: { id: true, name: true, imageUrl: true }, // ← phone removed
      },
      address: true,
      payment: true,
    },
  });

  if (!order) throw new AppError("Order not found.", 404);
  return order;
};

// ─────────────────────────────────────────────────────────────
// CANCEL ORDER
// ─────────────────────────────────────────────────────────────
export const cancelOrder = async (orderId, userId) => {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
  });

  if (!order) throw new AppError("Order not found.", 404);

  const cancellableStatuses = ["PENDING", "CONFIRMED"];
  if (!cancellableStatuses.includes(order.status)) {
    throw new AppError(
      `Order cannot be cancelled. Current status: ${order.status}`,
      400
    );
  }

  const cancelledOrder = await prisma.$transaction(async (tx) => {
    const updated = await tx.order.update({
      where: { id: orderId },
      data:  { status: "CANCELLED", cancelledAt: new Date() },
    });

    if (order.deliveryAgentId) {
      await tx.deliveryAgent.update({
        where: { id: order.deliveryAgentId },
        data: { availabilityStatus: "AVAILABLE" },
      });
    }

    return updated;
  });

  if (cancelledOrder.deliveryAgentId) {
    dispatchUnassignedOrders().catch(err => {
      console.error("[OrderService] Error dispatching orders after cancel:", err.message);
    });
  }

  // Publish to Notification System
  publishEvent("order.status.cancelled", {
    eventId: uuidv4(),
    eventType: "ORDER_CANCELLED",
    source: "order-service",
    data: { orderId, userId: order.userId, restaurantName: "Your Restaurant" }, // Ideally fetch restaurant name
    timestamp: new Date().toISOString(),
  }).catch((err) => console.error("Failed to publish ORDER_CANCELLED event:", err));

  return cancelledOrder;
};


// UPDATE ORDER STATUS (Restaurant Owner / Admin)

export const updateOrderStatus = async (orderId, ownerId, newStatus) => {
  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
      restaurant: { ownerId },
    },
    include: {
      restaurant: true,
    },
  });

  if (!order)
    throw new AppError("Order not found or access denied.", 404);

  validateTransition(order.status, newStatus);

  if (
    order.paymentMethod === "ONLINE" &&
    order.paymentStatus !== "PAID" &&
    newStatus !== "CANCELLED" &&
    newStatus !== "REJECTED"
  ) {
    throw new AppError(
      "Cannot process this order because the online payment is still pending.",
      400
    );
  }

  const statusData = {
    status: newStatus,
  };

  if (newStatus === ORDER_STATUS.CONFIRMED)
    statusData.confirmedAt = new Date();

  if (newStatus === ORDER_STATUS.DELIVERED)
    statusData.deliveredAt = new Date();

  // Restaurant only marks the order ready.
  // Dispatch service handles delivery assignment.
  if (newStatus === ORDER_STATUS.READY_FOR_PICKUP) {
    statusData.status = ORDER_STATUS.READY_FOR_PICKUP;
  }
  if (newStatus === "CANCELLED") {
    statusData.cancelledAt = new Date();
  }

  const updatedOrder = await prisma.$transaction(async (tx) => {
    const updated = await tx.order.update({
      where: {
        id: orderId,
      },
      data: statusData,
      include: {
        deliveryAgent: {
          include: {
            user: { select: { id: true, name: true, phone: true } },
          },
        },
        user: { select: { name: true, phone: true } },
        restaurant: { select: { name: true } },
      },
    });

    if ((newStatus === ORDER_STATUS.DELIVERED || newStatus === "CANCELLED") && updated.deliveryAgentId) {
      await tx.deliveryAgent.update({
        where: { id: updated.deliveryAgentId },
        data: { availabilityStatus: "AVAILABLE" },
      });
    }

    return updated;
  });

  if ((newStatus === ORDER_STATUS.DELIVERED || newStatus === "CANCELLED") && updatedOrder.deliveryAgentId) {
    dispatchUnassignedOrders().catch(err => {
      console.error("[OrderService] Error dispatching orders after status update:", err.message);
    });
  }

  if (
    (newStatus === ORDER_STATUS.PREPARING || newStatus === ORDER_STATUS.READY_FOR_PICKUP) &&
    !updatedOrder.deliveryAgentId
  ) {
    // Cannot return yet, so we await assignment, then publish
    const assignedOrder = await assignDeliveryAgent(updatedOrder.id);
    return assignedOrder;
  }

  // Publish to Notification System
  const publishEventsMap = {
    [ORDER_STATUS.CONFIRMED]: { routingKey: "order.status.confirmed", type: "ORDER_CONFIRMED" },
    [ORDER_STATUS.DELIVERED]: { routingKey: "order.status.delivered", type: "ORDER_DELIVERED" },
    "CANCELLED": { routingKey: "order.status.cancelled", type: "ORDER_CANCELLED" }
  };

  if (publishEventsMap[newStatus]) {
    const { routingKey, type } = publishEventsMap[newStatus];
    publishEvent(routingKey, {
      eventId: uuidv4(),
      eventType: type,
      source: "order-service",
      data: { orderId: updatedOrder.id, userId: updatedOrder.userId, restaurantName: updatedOrder.restaurant?.name },
      timestamp: new Date().toISOString(),
    }).catch((err) => console.error(`Failed to publish ${type} event:`, err));
  }

  return updatedOrder;
};

//GET RESTAURANT ORDERS (Owner dashboard)
export const getRestaurantOrders = async (ownerId, { status, page = 1, limit = 20 } = {}) => {
  const restaurants = await prisma.restaurant.findMany({
    where:  { ownerId },
    select: { id: true },
  });

  if (restaurants.length === 0) {
    return { orders: [], pagination: { total: 0, page: 1, limit, totalPages: 0 } };
  }

  const restaurantIds = restaurants.map((r) => r.id);
  const skip          = (page - 1) * limit;

  const where = {
    restaurantId: { in: restaurantIds },
    ...(status ? { status } : {
      status: { in: ["PENDING", "CONFIRMED", "PREPARING", "READY_FOR_PICKUP", "OUT_FOR_DELIVERY"] },
    }),
  };

  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      skip,
      take:    limit,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { name: true, phone: true, email: true },
        },
        restaurant: {
          select: { name: true },
        },
        orderItems: {
          include: {
            menuItem: { select: { name: true, imageUrl: true, isVeg: true } },
          },
        },
        address:       true,
        payment:       true,
        deliveryAgent: {
          include: {
            user: { select: { name: true, phone: true } },
          },
        },
      },
    }),
    prisma.order.count({ where }),
  ]);

  return {
    orders,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};



export const agentPickupOrder = async (orderId, agentUserId) => {
  // 1. Find agent profile
  const agent = await prisma.deliveryAgent.findUnique({
    where: { userId: agentUserId },
  });

  if (!agent) throw new AppError("Delivery agent profile not found.", 404);

  // 2. Find order assigned to this agent
  const order = await prisma.order.findFirst({
    where: {
      id:              orderId,
      deliveryAgentId: agent.id,
    },
  });

  if (!order) throw new AppError("Order not found or not assigned to you.", 404);

  // 3. Validate transition
  validateTransition(order.status, "OUT_FOR_DELIVERY");

  // 4. Update order status
  const updatedOrder = await prisma.order.update({
    where: { id: orderId },
    data:  { status: "OUT_FOR_DELIVERY" },
    include: {
      user:       { select: { name: true, phone: true } },
      restaurant: { select: { name: true } },
      address:    true,
    },
  });

  // Publish to Notification System
  publishEvent("order.status.out_for_delivery", {
    eventId: uuidv4(),
    eventType: "ORDER_OUT_FOR_DELIVERY",
    source: "order-service",
    data: { orderId, userId: updatedOrder.userId, restaurantName: updatedOrder.restaurant?.name },
    timestamp: new Date().toISOString(),
  }).catch((err) => console.error("Failed to publish ORDER_OUT_FOR_DELIVERY event:", err));

  return updatedOrder;
};


export const markDelivered = async (orderId, agentUserId) => {
  // Find delivery agent
  const agent = await prisma.deliveryAgent.findUnique({
    where: {
      userId: agentUserId,
    },
  });

  if (!agent) {
    throw new AppError("Delivery agent profile not found.", 404);
  }

  // Find assigned order
  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
      deliveryAgentId: agent.id,
    },
  });

  if (!order) {
    throw new AppError("Order not found or not assigned to you.", 404);
  }

  // Validate transition
  validateTransition(order.status, "DELIVERED");

  const updatedOrder = await prisma.$transaction(async (tx) => {
    // 1. Update order
    const updated = await tx.order.update({
      where: { id: orderId },
      data: {
        status: "DELIVERED",
        deliveredAt: new Date(),
      },
      include: {
        user: true,
        restaurant: true,
        address: true,
      },
    });

    // 2. Make agent available again
    await tx.deliveryAgent.update({
      where: { id: agent.id },
      data: { availabilityStatus: "AVAILABLE" },
    });

    // 3. Update payment to PAID if COD
    if (updated.paymentMethod === "CASH_ON_DELIVERY") {
      await tx.payment.update({
        where: { orderId: orderId },
        data: { status: "PAID" },
      });
      await tx.order.update({
        where: { id: orderId },
        data: { paymentStatus: "PAID" },
      });
    }

    return updated;
  });

  emitOrderStatusUpdate(updatedOrder);

  dispatchUnassignedOrders().catch(err => {
    console.error("[OrderService] Error dispatching orders after markDelivered:", err.message);
  });

  
  publishEvent("order.status.delivered", {
    eventId: uuidv4(),
    eventType: "ORDER_DELIVERED",
    source: "order-service",
    data: { orderId, userId: updatedOrder.userId, restaurantName: updatedOrder.restaurant?.name },
    timestamp: new Date().toISOString(),
  }).catch((err) => console.error("Failed to publish ORDER_DELIVERED event:", err));

  return updatedOrder;
};

export const getInvoice = async (orderId, userId) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId }
  });
  if (!order) {
    throw new AppError('Order not found', 404);
  }
  if (order.userId !== userId) {
    throw new AppError('Access denied', 403);
  }
  const invoice = await prisma.invoice.findUnique({
    where: { orderId: orderId }
  });
  console.log("getInvoice - found invoice:", invoice);
  if (!invoice || invoice.status !== 'GENERATED') {
    console.log("getInvoice - returning GENERATING");
    return { status: 'GENERATING' };
  }
  console.log("getInvoice - returning GENERATED");
  return { status: 'GENERATED', pdfUrl: invoice.pdfUrl };
};

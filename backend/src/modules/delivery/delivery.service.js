// src/modules/delivery/delivery.service.js
import prisma   from "../../config/database.js";
import AppError from "../../utils/AppError.js";

// GET AGENT PROFILE by userId
export const getAgentByUserId = async (userId) => {
  const agent = await prisma.deliveryAgent.findUnique({
    where:   { userId },
    include: { user: { select: { name: true, email: true, phone: true } } },
  });

  if (!agent) throw new AppError("Delivery agent profile not found.", 404);
  return agent;
};

// GET AGENT'S ASSIGNED ORDERS
export const getAgentOrders = async (userId) => {
  const agent = await getAgentByUserId(userId);

  const orders = await prisma.order.findMany({
    where: {
      deliveryAgentId: agent.id,
      status: {
    in: [
        "READY_FOR_PICKUP",
        "OUT_FOR_DELIVERY"
    ]
},
    },
    include: {
      user:       { select: { name: true, phone: true } },
      restaurant: {
        select: {
          name: true, address: true,
          latitude: true, longitude: true,
        },
      },
      address:    true,
      orderItems: { take: 3, select: { itemName: true, quantity: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return { agent, orders };
};

// ASSIGN DELIVERY AGENT TO ORDER (Admin/Owner)
export const assignDeliveryAgent = async (orderId, agentId) => {
  const agent = await prisma.deliveryAgent.findUnique({
    where: { id: agentId },
  });

  if (!agent)                                  throw new AppError("Delivery agent not found.", 404);
  if (agent.availabilityStatus === "ON_DELIVERY") throw new AppError("Agent is already on a delivery.", 400);

  const [order] = await prisma.$transaction([
    prisma.order.update({
      where: { id: orderId },
      data:  {
        deliveryAgentId: agentId,
        status:          "OUT_FOR_DELIVERY",
      },
      include: {
        deliveryAgent: {
          include: { user: { select: { name: true, phone: true } } },
        },
        user:       { select: { name: true, phone: true } },
        restaurant: { select: { name: true } },
        address:    true,
      },
    }),
    prisma.deliveryAgent.update({
      where: { id: agentId },
      data:  { availabilityStatus: "ON_DELIVERY" },
    }),
  ]);

  return order;
};


// Called every time agent sends a location update via Socket.IO
// WHY SAVE TO DB: Full history for route drawing + audit trail

export const saveLocationPing = async ({
  orderId,
  deliveryAgentId,
  latitude,
  longitude,
  speed    = 0,
  accuracy = null,
}) => {
  // Save to location history (delivery_locations table)
  const location = await prisma.deliveryLocation.create({
    data: {
      orderId,
      deliveryAgentId,
      latitude,
      longitude,
      speed,
      accuracy,
    },
  });

  // Update agent's current location snapshot (fast lookup)
  await prisma.deliveryAgent.update({
    where: { id: deliveryAgentId },
    data: {
      currentLatitude:  latitude,
      currentLongitude: longitude,
      lastLocationAt:   new Date(),
    },
  });

  return location;
};

// ─────────────────────────────────────────────────────────────
// GET CURRENT LOCATION OF AGENT FOR AN ORDER
// Used when customer first opens tracking page
// ─────────────────────────────────────────────────────────────
export const getCurrentLocation = async (orderId, userId) => {
  const order = await prisma.order.findFirst({
    where:   { id: orderId, userId },
    include: {
      deliveryAgent: {
        include: {
          user: { select: { name: true, phone: true } },
        },
      },
      restaurant: {
        select: { name: true, latitude: true, longitude: true, address: true },
      },
      address: true,
    },
  });

  if (!order) throw new AppError("Order not found.", 404);

  if (!order.deliveryAgentId) {
    throw new AppError("No delivery agent assigned yet.", 400);
  }

  return {
    orderId:        order.id,
    status:         order.status,
    agentName:      order.deliveryAgent.user.name,
    agentPhone:     order.deliveryAgent.user.phone,
    currentLatitude:  order.deliveryAgent.currentLatitude,
    currentLongitude: order.deliveryAgent.currentLongitude,
    lastLocationAt:   order.deliveryAgent.lastLocationAt,
    restaurant: {
      name:      order.restaurant.name,
      address:   order.restaurant.address,
      latitude:  order.restaurant.latitude,
      longitude: order.restaurant.longitude,
    },
    deliveryAddress: order.deliveryAddress,
    customerLatitude:  order.address?.latitude,
    customerLongitude: order.address?.longitude,
  };
};


export const getLocationHistory = async (orderId) => {
  const locations = await prisma.deliveryLocation.findMany({
    where:   { orderId },
    orderBy: { timestamp: "asc" },
    select: {
      latitude:  true,
      longitude: true,
      timestamp: true,
      speed:     true,
    },
  });

  return locations;
};

// MARK ORDER DELIVERED (called by agent)
export const markDelivered = async (orderId, agentUserId) => {
  const agent = await getAgentByUserId(agentUserId);

  const order = await prisma.order.findFirst({
    where: { id: orderId, deliveryAgentId: agent.id },
  });

  if (!order) throw new AppError("Order not found or not assigned to you.", 404);
  if (order.status === "DELIVERED") throw new AppError("Order already marked delivered.", 400);

  const [updatedOrder] = await prisma.$transaction([
    prisma.order.update({
      where: { id: orderId },
      data: {
        status:      "DELIVERED",
        deliveredAt: new Date(),
      },
    }),
    // Free up the agent
    prisma.deliveryAgent.update({
      where: { id: agent.id },
      data:  { availabilityStatus: "AVAILABLE" },
    }),
  ]);
  
  dispatchUnassignedOrders().catch(err => {
    console.error("[DeliveryService] Error dispatching orders after delivery:", err.message);
  });

  return updatedOrder;
};

import { dispatchUnassignedOrders } from "./dispatch.service.js";

// UPDATE AGENT AVAILABILITY
export const updateAgentAvailability = async (userId, status) => {
  const validStatuses = ["AVAILABLE", "OFFLINE"];
  if (!validStatuses.includes(status)) {
    throw new AppError("Invalid availability status.", 400);
  }

  const agent = await prisma.deliveryAgent.update({
    where: { userId },
    data:  { availabilityStatus: status },
    include: { user: { select: { name: true } } },
  });

  if (status === "AVAILABLE") {
    dispatchUnassignedOrders().catch(err => {
      console.error("[DeliveryService] Error dispatching orders on availability change:", err.message);
    });
  }

  return agent;
};

export const getAvailableAgents = async () => {
  return prisma.deliveryAgent.findMany({
    where: {
      availabilityStatus: "AVAILABLE",
      isActive:           true,
    },
    include: {
      user: { select: { name: true, phone: true, email: true } },
    },
  });
};

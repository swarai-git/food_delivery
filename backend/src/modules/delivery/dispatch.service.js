
import prisma from "../../config/database.js";
import AppError from "../../utils/AppError.js";
import { ORDER_STATUS } from "../../config/orderStatus.js";
import { emitOrderStatusUpdate } from "../../utils/socketEmitter.js";
import { haversineDistance } from "../../utils/eta.js";

import { publishEvent } from "../../config/rabbitmq.js";
import { v4 as uuidv4 } from "uuid";

// Find nearest available delivery partner

export const findAvailableAgent = async (restaurant) => {

  const agents = await prisma.deliveryAgent.findMany({
    where: {
      isActive: true,
      availabilityStatus: "AVAILABLE",
    },
  });

  if (!agents.length) {
    return null;
  }

  if (
    restaurant.latitude == null ||
    restaurant.longitude == null
  ) {
    console.log("[Dispatch] Restaurant has no coordinates.");
    return agents[0];
  }

  let nearestAgent = agents[0];
  let shortestDistance = Number.MAX_VALUE;

  for (const agent of agents) {

    
    if (
      agent.currentLatitude == null ||
      agent.currentLongitude == null
    ) {
      continue;
    }

    const distance = haversineDistance(
      restaurant.latitude,
      restaurant.longitude,
      agent.currentLatitude,
      agent.currentLongitude
    );

    if (distance < shortestDistance) {
      shortestDistance = distance;
      nearestAgent = agent;
    }
  }

  console.log(
    `[Dispatch] Selected agent ${nearestAgent.id}`
  );

  return nearestAgent;
};

export const assignDeliveryAgent = async (orderId) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { restaurant: true },
  });

  if (!order) throw new AppError("Order not found.", 404);
  if (order.deliveryAgentId) return order;

  const agent = await findAvailableAgent(order.restaurant);

  if (!agent) {
    console.log("[Dispatch] No available delivery partner.");
    return order;
  }

  let updatedOrder;
  try {
    updatedOrder = await prisma.$transaction(async (tx) => {
      
      const checkOrder = await tx.order.findUnique({ where: { id: orderId } });
      if (checkOrder.deliveryAgentId) {
        throw new Error("ALREADY_ASSIGNED");
      }

      const checkAgent = await tx.deliveryAgent.findUnique({ where: { id: agent.id } });
      if (checkAgent.availabilityStatus !== "AVAILABLE") {
        throw new Error("AGENT_UNAVAILABLE");
      }

      const updated = await tx.order.update({
        where: { id: orderId },
        data: { deliveryAgentId: agent.id },
        include: {
          deliveryAgent: {
            include: { user: true },
          },
        },
      });

      await tx.deliveryAgent.update({
        where: { id: agent.id },
        data: { availabilityStatus: "ON_DELIVERY" },
      });

      return updated;
    });
  } catch (err) {
    if (err.message === "ALREADY_ASSIGNED" || err.message === "AGENT_UNAVAILABLE") {
      console.log(`[Dispatch] Concurrency safely handled: ${err.message}`);
      return order;
    }
    throw err;
  }

  emitOrderStatusUpdate(updatedOrder);

  try {
    const { getIO } = await import("../../config/socket.js");
    getIO().to(`user:${updatedOrder.deliveryAgent.userId}`).emit("agent:assigned", {
      orderId: updatedOrder.id
    });
  } catch (err) {
    console.error("[Dispatch] Socket emit error for agent:assigned:", err.message);
  }

  
  publishEvent("delivery.status.assigned", {
    eventId: uuidv4(),
    eventType: "DELIVERY_PARTNER_ASSIGNED",
    source: "delivery-service",
    data: { orderId: updatedOrder.id, userId: updatedOrder.userId, deliveryPartnerName: updatedOrder.deliveryAgent.user.name },
    timestamp: new Date().toISOString(),
  }).catch((err) => console.error("Failed to publish DELIVERY_PARTNER_ASSIGNED event:", err));

  console.log(`[Dispatch] Assigned ${agent.id} -> ${order.id}`);

  return updatedOrder;
};


export const dispatchUnassignedOrders = async () => {
  console.log("[Dispatch] Checking for unassigned orders...");
  
  const unassignedOrders = await prisma.order.findMany({
    where: {
      status: { in: ["PREPARING", "READY_FOR_PICKUP"] },
      deliveryAgentId: null,
    },
    orderBy: { createdAt: "asc" },
  });

  for (const order of unassignedOrders) {
    try {
      await assignDeliveryAgent(order.id);
    } catch (err) {
      console.error(`[Dispatch] Auto-assign failed for ${order.id}:`, err.message);
    }
  }
};
import prisma from "../config/database.js";
import { sendNotificationEmail } from "../services/email.service.js";

// Hardcoded for now. In a real app, use an env var for the API base URL.
const API_URL = process.env.API_URL || "http://localhost:5000/api/v1";

const formatEmailContent = (type, data) => {
  switch (type) {
    case "ORDER_CONFIRMED":
      return {
        subject: "Your Order is Confirmed!",
        html: `<h2>Order Confirmed!</h2><p>Your order <b>${data.orderId}</b> from ${data.restaurantName} has been confirmed and is being prepared.</p>`,
      };
    case "ORDER_CANCELLED":
      return {
        subject: "Order Cancelled",
        html: `<h2>Order Cancelled</h2><p>Your order <b>${data.orderId}</b> from ${data.restaurantName} has been cancelled.</p>`,
      };
    case "PAYMENT_FAILED":
      return {
        subject: "Payment Failed",
        html: `<h2>Payment Failed</h2><p>The payment for order <b>${data.orderId}</b> failed. Please try again.</p>`,
      };
    case "DELIVERY_PARTNER_ASSIGNED":
      return {
        subject: "Delivery Partner Assigned",
        html: `<h2>Delivery Partner Assigned</h2><p><b>${data.deliveryPartnerName || 'A delivery partner'}</b> is picking up your order <b>${data.orderId}</b>.</p>`,
      };
    case "ORDER_OUT_FOR_DELIVERY":
      return {
        subject: "Out for Delivery",
        html: `<h2>Out for Delivery</h2><p>Your order <b>${data.orderId}</b> from ${data.restaurantName} is on the way!</p>`,
      };
    case "ORDER_DELIVERED":
      return {
        subject: "Order Delivered!",
        html: `<h2>Order Delivered</h2><p>Your order <b>${data.orderId}</b> from ${data.restaurantName} has been delivered. Enjoy your meal!</p>`,
      };
    default:
      return null;
  }
};

const formatNotificationTitle = (type, data) => {
  switch (type) {
    case "ORDER_CONFIRMED": return `Order Confirmed`;
    case "ORDER_CANCELLED": return `Order Cancelled`;
    case "PAYMENT_FAILED": return `Payment Failed`;
    case "DELIVERY_PARTNER_ASSIGNED": return `Delivery Partner Assigned`;
    case "ORDER_OUT_FOR_DELIVERY": return `Out for Delivery`;
    case "ORDER_DELIVERED": return `Order Delivered`;
    case "REFUND_PROCESSED": return `Refund Processed`;
    default: return "New Notification";
  }
};

const formatNotificationMessage = (type, data) => {
  switch (type) {
    case "ORDER_CONFIRMED": return `Your order from ${data.restaurantName || 'the restaurant'} has been confirmed.`;
    case "ORDER_CANCELLED": return `Your order from ${data.restaurantName || 'the restaurant'} has been cancelled.`;
    case "PAYMENT_FAILED": return `We couldn't process the payment for your order. Please try again.`;
    case "DELIVERY_PARTNER_ASSIGNED": return `${data.deliveryPartnerName || 'A delivery partner'} is picking up your order.`;
    case "ORDER_OUT_FOR_DELIVERY": return `Your order is on the way. It will reach you soon.`;
    case "ORDER_DELIVERED": return `Your order from ${data.restaurantName || 'the restaurant'} has been delivered. Enjoy your meal!`;
    case "REFUND_PROCESSED": return `Your refund for order #${data.orderId ? data.orderId.substring(0,8).toUpperCase() : 'your order'} has been processed.`;
    default: return "You have a new update.";
  }
};
  
export const processNotification = async (msg, channel) => {
  try {
    const content = JSON.parse(msg.content.toString());
    // Support both the old schema (type, recipientId) and the new schema (eventType, source)
    const { eventId, type, eventType, recipientId, data, timestamp } = content;

    const actualType = eventType || type;
    const actualRecipientId = data?.userId || recipientId;
    const safeData = data || {};

    if (!eventId) {
      console.warn(`[Worker] Dropping invalid message: missing eventId`);
      return channel.ack(msg);
    }

    console.log(`[Worker] Processing event: ${actualType} for user: ${actualRecipientId}`);

    // Database Insert (Idempotent)
    let notification;
    try {
      notification = await prisma.notification.create({
        data: {
          eventId,
          userId: actualRecipientId,
          title: formatNotificationTitle(actualType, safeData),
          message: formatNotificationMessage(actualType, safeData),
          type: actualType,
          orderId: safeData.orderId,
        },
        include: { user: { select: { email: true } } }
      });
    } catch (dbError) {
  
      if (dbError.code === "P2002") {
        console.log(`[Worker] Duplicate eventId ${eventId} detected. Skipping.`);
        channel.ack(msg);
        return;
      }
      if (dbError.code === "P2003") {
        console.log(`[Worker] Invalid user_id or foreign key error for eventId ${eventId}. Dropping message.`);
        channel.ack(msg);
        return;
      }
      throw dbError; // Throw other DB errors to requeue
    }

    //Internal HTTP Socket Push
    try {
      await fetch(`${API_URL}/notifications/internal/socket-emit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          secret: process.env.WORKER_INTERNAL_SECRET,
          room: `user:${actualRecipientId}`,
          event: "notification:new",
          payload: notification,
        }),
      });
      console.log(`[Worker] Real-time socket event pushed via internal API`);
    } catch (httpError) {
      console.error("[Worker] Failed to push to internal socket API:", httpError.message);
      
    }

    // Email (Selective)
    const emailData = formatEmailContent(actualType, safeData);
    if (emailData && notification.user?.email) {
      try {
        await sendNotificationEmail({
          to: notification.user.email,
          subject: emailData.subject,
          html: emailData.html,
        });
      } catch (emailError) {
        console.error("[Worker] Failed to send email, but DB insertion succeeded:", emailError.message);
        // Do not throw, we still want to ACK to prevent duplicate DB records
      }
    }

    //acknowledge
    channel.ack(msg);
    console.log(`[Worker] Successfully processed and ACKed ${eventId}`);
    
  } catch (error) {
    console.error("[Worker] Fatal error processing message:", error.message);
    // Nack without requeue to prevent hanging the channel on poison messages
    channel.nack(msg, false, false);
  }
};

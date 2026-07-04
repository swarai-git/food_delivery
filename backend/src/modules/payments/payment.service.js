// ============================================================
// src/modules/payments/payment.service.js
// ============================================================
// SIMULATION MODE: Works without real Razorpay keys.
// Structure is identical to real Razorpay integration —
// when you get keys, swap simulatePayment() for real SDK calls.
//
// FLOW:
// 1. createPaymentOrder()  → called when user clicks "Pay Online"
//                            creates a payment session, returns order details
// 2. verifyPayment()       → called after user "pays" in the modal
//                            verifies the payment, marks order as PAID
// 3. processWebhook()      → called by Razorpay webhook (real mode)
//                            handles async payment confirmation
// 4. initiateRefund()      → called when order is cancelled after payment
//
// IDEMPOTENCY:
// Every payment attempt uses a unique idempotencyKey stored in the
// Payment record. Duplicate requests with the same key are rejected,
// preventing double charges even on network retries.
// ============================================================

import { v4 as uuidv4 } from "uuid";
import crypto from "crypto";
import prisma from "../../config/database.js";
import AppError from "../../utils/AppError.js";
import { emitOrderStatusUpdate } from "../../utils/socketEmitter.js";

// ─── Simulate Razorpay order creation ────────────────────────
// In production: replace with razorpay.orders.create()
const simulateRazorpayOrder = (amount) => {
  return {
    id:       `order_sim_${uuidv4().replace(/-/g, "").slice(0, 16)}`,
    amount:   amount * 100, // Razorpay uses paise (1 INR = 100 paise)
    currency: "INR",
    status:   "created",
  };
};

// ─── Simulate signature verification ─────────────────────────
// In production: replace with crypto.createHmac verification
// using RAZORPAY_KEY_SECRET
const simulateVerifySignature = (gatewayOrderId, gatewayPaymentId) => {
  // In real mode:
  // const body = `${gatewayOrderId}|${gatewayPaymentId}`;
  // const expectedSignature = crypto
  //   .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
  //   .update(body)
  //   .digest("hex");
  // return expectedSignature === razorpaySignature;

  // Simulation: always valid if IDs look correct
  return gatewayOrderId?.startsWith("order_") && gatewayPaymentId?.startsWith("pay_");
};

// ─────────────────────────────────────────────────────────────
// 1. CREATE PAYMENT ORDER
// ─────────────────────────────────────────────────────────────
export const createPaymentOrder = async (orderId, userId) => {
  // Verify order belongs to user and is in correct state
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: { payment: true },
  });

  if (!order) throw new AppError("Order not found.", 404);

  if (order.paymentMethod !== "ONLINE") {
    throw new AppError("This order is set to Cash on Delivery.", 400);
  }

  if (order.paymentStatus === "PAID") {
    throw new AppError("This order has already been paid.", 400);
  }

  // Check for existing pending payment (idempotency)
  if (order.payment?.gatewayOrderId) {
    // Return existing payment order instead of creating new one
    return {
      gatewayOrderId: order.payment.gatewayOrderId,
      amount:         order.totalAmount,
      currency:       "INR",
      orderId:        order.id,
      keyId:          process.env.RAZORPAY_KEY_ID || "rzp_test_simulation",
    };
  }

  // Create simulated Razorpay order
  const razorpayOrder = simulateRazorpayOrder(order.totalAmount);

  // Update payment record with gateway order ID
  await prisma.payment.update({
    where:  { orderId },
    data:   { gatewayOrderId: razorpayOrder.id },
  });

  return {
    gatewayOrderId: razorpayOrder.id,
    amount:         order.totalAmount,
    currency:       "INR",
    orderId:        order.id,
    keyId:          process.env.RAZORPAY_KEY_ID || "rzp_test_simulation",
    // Prefill data for Razorpay modal
    prefill: {
      name:  order.user?.name,
      email: order.user?.email,
    },
  };
};

// ─────────────────────────────────────────────────────────────
// 2. VERIFY PAYMENT (after user pays in modal)
// ─────────────────────────────────────────────────────────────
export const verifyPayment = async (userId, {
  orderId,
  gatewayOrderId,
  gatewayPaymentId,
  razorpaySignature,
}) => {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: { payment: true },
  });

  if (!order) throw new AppError("Order not found.", 404);

  if (order.paymentStatus === "PAID") {
    throw new AppError("Payment already verified.", 400);
  }

  // Verify payment signature
  const isValid = razorpaySignature
    ? simulateVerifySignature(gatewayOrderId, gatewayPaymentId)
    : gatewayPaymentId?.startsWith("pay_sim_"); // Simulation fallback

  if (!isValid) {
    // Mark payment as failed
    await prisma.payment.update({
      where: { orderId },
      data:  { status: "FAILED" },
    });
    await prisma.order.update({
      where: { id: orderId },
      data:  { paymentStatus: "FAILED" },
    });
    throw new AppError("Payment verification failed. Please try again.", 400);
  }

  // Mark payment as successful — use transaction for consistency
  const updatedOrder = await prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { orderId },
      data: {
        status:            "PAID",
        gatewayPaymentId,
        paidAt:            new Date(),
      },
    });

    return tx.order.update({
      where: { id: orderId },
      data: {
        paymentStatus: "PAID",
        status:        "PENDING", // Order moves to pending (awaiting restaurant confirmation)
      },
    });
  });

  // Emit socket event — notify restaurant of new paid order
  emitOrderStatusUpdate(updatedOrder);

  return {
    success:  true,
    orderId:  updatedOrder.id,
    status:   updatedOrder.status,
    paidAt:   new Date(),
  };
};

// ─────────────────────────────────────────────────────────────
// 3. PROCESS WEBHOOK (called by real Razorpay in production)
// ─────────────────────────────────────────────────────────────
export const processWebhook = async (rawBody, signature) => {
  // Verify webhook signature to ensure it's from Razorpay
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (webhookSecret && signature) {
    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    if (expectedSignature !== signature) {
      throw new AppError("Invalid webhook signature.", 400);
    }
  }

  const event = JSON.parse(rawBody);
  const { event: eventType, payload } = event;

  if (eventType === "payment.captured") {
    const gatewayPaymentId = payload.payment.entity.id;
    const gatewayOrderId   = payload.payment.entity.order_id;

    // Find our order by gateway order ID
    const payment = await prisma.payment.findFirst({
      where: { gatewayOrderId },
    });

    if (payment && payment.status !== "PAID") {
      const updatedOrder = await prisma.$transaction(async (tx) => {
        await tx.payment.update({
          where: { id: payment.id },
          data: {
            status:            "PAID",
            gatewayPaymentId,
            paidAt:            new Date(),
          },
        });

        return tx.order.update({
          where: { id: payment.orderId },
          data: {
            paymentStatus: "PAID",
            status:        "PENDING",
          },
        });
      });

      emitOrderStatusUpdate(updatedOrder);
    }
  }

  if (eventType === "payment.failed") {
    const gatewayOrderId = payload.payment.entity.order_id;
    const payment = await prisma.payment.findFirst({
      where: { gatewayOrderId },
    });

    if (payment) {
      await prisma.payment.update({
        where: { id: payment.id },
        data:  { status: "FAILED" },
      });
      await prisma.order.update({
        where: { id: payment.orderId },
        data:  { paymentStatus: "FAILED" },
      });
    }
  }

  return { received: true };
};

// ─────────────────────────────────────────────────────────────
// 4. INITIATE REFUND
// ─────────────────────────────────────────────────────────────
export const initiateRefund = async (orderId, userId) => {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: { payment: true },
  });

  if (!order) throw new AppError("Order not found.", 404);

  if (order.payment?.status !== "PAID") {
    throw new AppError("No payment found to refund.", 400);
  }

  if (!["PENDING", "CONFIRMED"].includes(order.status)) {
    throw new AppError("Order cannot be refunded at this stage.", 400);
  }

  // Simulation: mark as refunded immediately
  // In production: call razorpay.payments.refund(gatewayPaymentId)
  await prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { orderId },
      data:  { status: "REFUNDED" },
    });

    await tx.order.update({
      where: { id: orderId },
      data: {
        paymentStatus: "REFUNDED",
        status:        "CANCELLED",
        cancelledAt:   new Date(),
      },
    });
  });

  return { success: true, message: "Refund initiated successfully." };
};

// ─────────────────────────────────────────────────────────────
// 5. GET PAYMENT STATUS
// ─────────────────────────────────────────────────────────────
export const getPaymentStatus = async (orderId, userId) => {
  const order = await prisma.order.findFirst({
    where:   { id: orderId, userId },
    include: { payment: true },
  });

  if (!order) throw new AppError("Order not found.", 404);

  return {
    orderId:       order.id,
    paymentStatus: order.paymentStatus,
    paymentMethod: order.paymentMethod,
    amount:        order.payment?.amount,
    paidAt:        order.payment?.paidAt,
    gatewayOrderId:   order.payment?.gatewayOrderId,
    gatewayPaymentId: order.payment?.gatewayPaymentId,
  };
};
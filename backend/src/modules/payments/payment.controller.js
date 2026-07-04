// src/modules/payments/payment.controller.js
import * as paymentService from "./payment.service.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import { HTTP_STATUS } from "../../config/constants.js";
import asyncHandler from "../../utils/asyncHandler.js";

// POST /api/v1/payments/create-order
// Called when user clicks "Pay Online" — creates payment session
export const createPaymentOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.body;
  const result = await paymentService.createPaymentOrder(orderId, req.user.id);
  sendSuccess(res, HTTP_STATUS.OK, "Payment order created.", result);
});

// POST /api/v1/payments/verify
// Called after user completes payment in modal
export const verifyPayment = asyncHandler(async (req, res) => {
  const {
    orderId,
    gatewayOrderId,
    gatewayPaymentId,
    razorpaySignature,
  } = req.body;

  const result = await paymentService.verifyPayment(req.user.id, {
    orderId,
    gatewayOrderId,
    gatewayPaymentId,
    razorpaySignature,
  });

  sendSuccess(res, HTTP_STATUS.OK, "Payment verified successfully.", result);
});

// POST /api/v1/payments/webhook
// Called by Razorpay server (no auth — uses signature verification)
export const handleWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers["x-razorpay-signature"];
  // Use raw body for signature verification
  const result = await paymentService.processWebhook(
    JSON.stringify(req.body),
    signature
  );
  res.status(HTTP_STATUS.OK).json(result);
});

// POST /api/v1/payments/refund
export const initiateRefund = asyncHandler(async (req, res) => {
  const { orderId } = req.body;
  const result = await paymentService.initiateRefund(orderId, req.user.id);
  sendSuccess(res, HTTP_STATUS.OK, "Refund initiated.", result);
});

// GET /api/v1/payments/status/:orderId
export const getPaymentStatus = asyncHandler(async (req, res) => {
  const result = await paymentService.getPaymentStatus(
    req.params.orderId,
    req.user.id
  );
  sendSuccess(res, HTTP_STATUS.OK, "Payment status retrieved.", result);
});
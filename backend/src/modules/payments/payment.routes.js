// src/modules/payments/payment.routes.js
import { Router } from "express";
import * as paymentController from "./payment.controller.js";
import { authenticate } from "../../middleware/auth.js";
import { body } from "express-validator";
import validate from "../../middleware/validate.js";

const router = Router();

// Webhook — NO auth (Razorpay calls this directly)
// Must be before router.use(authenticate)
router.post("/webhook", paymentController.handleWebhook);

// All other payment routes require authentication
router.use(authenticate);

router.post(
  "/create-order",
  [body("orderId").notEmpty().withMessage("Order ID is required.")],
  validate,
  paymentController.createPaymentOrder
);

router.post(
  "/verify",
  [
    body("orderId").notEmpty().withMessage("Order ID is required."),
    body("gatewayOrderId").notEmpty().withMessage("Gateway order ID is required."),
    body("gatewayPaymentId").notEmpty().withMessage("Gateway payment ID is required."),
  ],
  validate,
  paymentController.verifyPayment
);

router.post(
  "/refund",
  [body("orderId").notEmpty().withMessage("Order ID is required.")],
  validate,
  paymentController.initiateRefund
);

router.get("/status/:orderId", paymentController.getPaymentStatus);

export default router;
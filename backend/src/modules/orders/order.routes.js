// ============================================================
// src/modules/orders/order.routes.js
// ============================================================

import { Router } from "express";
import * as orderController from "./order.controller.js";
import { authenticate, authorize } from "../../middleware/auth.js";
import validate from "../../middleware/validate.js";
import { body } from "express-validator";

const router = Router();

router.use(authenticate);

const placeOrderValidator = [
  body("addressId").notEmpty().withMessage("Delivery address is required."),
  body("paymentMethod")
    .optional()
    .isIn(["CASH_ON_DELIVERY", "ONLINE"])
    .withMessage("Invalid payment method."),
];

const updateStatusValidator = [
  body("status")
    .isIn(["CONFIRMED", "PREPARING", "READY_FOR_PICKUP", "OUT_FOR_DELIVERY", "DELIVERED", "REJECTED"])
    .withMessage("Invalid order status."),
];

// Customer routes
router.post("/", placeOrderValidator, validate, orderController.placeOrder);
router.get("/", orderController.getOrderHistory);
router.get("/:orderId", orderController.getOrder);
router.patch("/:orderId/cancel", orderController.cancelOrder);

// Restaurant owner — update order status
router.patch(
  "/:orderId/status",
  authorize("RESTAURANT_OWNER", "ADMIN"),
  updateStatusValidator,
  validate,
  orderController.updateOrderStatus
);

export default router;

import { Router } from "express";
import { body, param } from "express-validator";
import { authenticate, authorize } from "../../middleware/auth.js";
import validate from "../../middleware/validate.js";
import * as deliveryController from "./delivery.controller.js";

const router = Router();

router.use(authenticate);

router.get(
  "/my-orders",
  authorize("DELIVERY_PARTNER"),
  deliveryController.getMyOrders
);

router.get(
  "/profile",
  authorize("DELIVERY_PARTNER"),
  deliveryController.getMyProfile
);

router.patch(
  "/availability",
  authorize("DELIVERY_PARTNER"),
  [
    body("status")
      .isIn(["AVAILABLE", "OFFLINE"])
      .withMessage("Status must be AVAILABLE or OFFLINE."),
  ],
  validate,
  deliveryController.updateAvailability
);

router.post(
  "/orders/:orderId/deliver",
  authorize("DELIVERY_PARTNER"),
  [
    param("orderId").isUUID().withMessage("Invalid order ID."),
  ],
  validate,
  deliveryController.markDelivered
);


router.get(
  "/track/:orderId",
  authorize("CUSTOMER", "ADMIN"),
  [
    param("orderId").isUUID().withMessage("Invalid order ID."),
  ],
  validate,
  deliveryController.getTrackingInfo
);

router.get(
  "/track/:orderId/history",
  authorize("CUSTOMER", "ADMIN"),
  [
    param("orderId").isUUID().withMessage("Invalid order ID."),
  ],
  validate,
  deliveryController.getLocationHistory
);

router.post(
  "/assign",
  authorize("ADMIN", "RESTAURANT_OWNER"),
  [
    body("orderId").isUUID().withMessage("Invalid order ID."),
    body("agentId").isUUID().withMessage("Invalid agent ID."),
  ],
  validate,
  deliveryController.assignAgent
);

router.get(
  "/agents/available",
  authorize("ADMIN", "RESTAURANT_OWNER"),
  deliveryController.getAvailableAgents
);

export default router;

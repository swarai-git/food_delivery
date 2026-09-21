import { Router } from "express";
import * as orderController from "./order.controller.js";
import { authenticate, authorize } from "../../middleware/auth.js";
import validate from "../../middleware/validate.js";
import { body } from "express-validator";

const router = Router();
router.use(authenticate);

const placeOrderValidator = [
  body("addressId")
    .notEmpty().withMessage("Delivery address is required."),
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

router.post("/", placeOrderValidator, validate, orderController.placeOrder);
router.get("/",  orderController.getOrderHistory);

router.get(
  "/restaurant",
  authorize("RESTAURANT_OWNER", "ADMIN"),
  orderController.getRestaurantOrders
);

router.get("/:orderId", orderController.getOrder);
router.get("/:orderId/invoice", orderController.getInvoice);
router.patch("/:orderId/cancel", orderController.cancelOrder);

router.patch(
  "/:orderId/status",
  authorize("RESTAURANT_OWNER", "ADMIN"),
  updateStatusValidator,
  validate,
  orderController.updateOrderStatus
);

// ── Business-specific endpoints ────────────────────────────────
// Restaurant Owner actions
router.post("/:orderId/accept",          authorize("RESTAURANT_OWNER", "ADMIN"), orderController.acceptOrder);
router.post("/:orderId/reject",          authorize("RESTAURANT_OWNER", "ADMIN"), orderController.rejectOrder);
router.post("/:orderId/start-preparing", authorize("RESTAURANT_OWNER", "ADMIN"), orderController.startPreparing);
router.post("/:orderId/ready",           authorize("RESTAURANT_OWNER", "ADMIN"), orderController.markReady);

// Delivery Agent actions
router.post("/:orderId/pickup",          authorize("DELIVERY_PARTNER"),          orderController.pickupOrder);
router.post("/:orderId/deliver",         authorize("DELIVERY_PARTNER"),          orderController.deliverOrder);



export default router;


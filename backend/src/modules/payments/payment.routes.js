
import { Router }      from "express";
import { body, param } from "express-validator";
import { authenticate } from "../../middleware/auth.js";
import validate         from "../../middleware/validate.js";
import * as paymentController from "./payment.controller.js";

const router = Router();

router.use(authenticate);

router.post(
  "/mock-verify",
  [
    body("orderId")
      .notEmpty().withMessage("Order ID is required.")
      .isUUID().withMessage("Invalid order ID format."),

    body("mockPaymentId")
      .notEmpty().withMessage("Mock payment ID is required.")
      .matches(/^pay_mock_/).withMessage("Invalid mock payment ID format."),

    body("mockOrderId")
      .notEmpty().withMessage("Mock order ID is required.")
      .matches(/^order_mock_/).withMessage("Invalid mock order ID format."),
  ],
  validate,
  paymentController.mockVerify
);


router.get("/history", paymentController.getHistory);


router.get(
  "/order/:orderId",
  [
    param("orderId")
      .isUUID().withMessage("Invalid order ID format."),
  ],
  validate,
  paymentController.getByOrderId
);

export default router;


import { Router } from "express";
import * as cartController from "./cart.controller.js";
import { authenticate } from "../../middleware/auth.js";
import validate from "../../middleware/validate.js";
import { body } from "express-validator";

const router = Router();

router.use(authenticate); 

const addItemValidator = [
  body("menuItemId").notEmpty().withMessage("Menu item ID is required."),
  body("quantity").optional().isInt({ min: 1 }).withMessage("Quantity must be at least 1."),
];

const updateItemValidator = [
  body("menuItemId").notEmpty().withMessage("Menu item ID is required."),
  body("quantity").isInt({ min: 0 }).withMessage("Quantity must be 0 or more."),
];

router.get("/", cartController.getCart);
router.post("/items", addItemValidator, validate, cartController.addToCart);
router.patch("/items", updateItemValidator, validate, cartController.updateCartItem);
router.delete("/", cartController.clearCart);

export default router;
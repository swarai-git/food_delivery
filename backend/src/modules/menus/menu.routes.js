
import { Router } from "express";
import * as menuController from "./menu.controller.js";
import { authenticate, authorize } from "../../middleware/auth.js";
import validate from "../../middleware/validate.js";
import { body } from "express-validator";
import { upload } from "../../middleware/upload.js";

const router = Router({ mergeParams: true });

const menuItemValidator = [
  body("name").trim().notEmpty().withMessage("Item name required."),
  body("price").isFloat({ min: 0 }).withMessage("Price must be a positive number."),
  body("category").trim().notEmpty().withMessage("Category is required."),
  body("isVeg").optional().isBoolean(),
];


router.get("/", menuController.getMenu);


router.post(
  "/",
  authenticate,
  authorize("RESTAURANT_OWNER", "ADMIN"),
  upload.single("image"),
  menuItemValidator,
  validate,
  menuController.addMenuItem
);

router.patch(
  "/:menuItemId",
  authenticate,
  authorize("RESTAURANT_OWNER", "ADMIN"),
  upload.single("image"),
  menuController.updateMenuItem
);

router.delete(
  "/:menuItemId",
  authenticate,
  authorize("RESTAURANT_OWNER", "ADMIN"),
  menuController.deleteMenuItem
);

export default router;

import { Router } from "express";
import * as restaurantController from "./restaurant.controller.js";
import { authenticate, authorize } from "../../middleware/auth.js";
import validate from "../../middleware/validate.js";
import {
  createRestaurantValidator,
  updateRestaurantValidator,
  listRestaurantsValidator,
} from "../../validators/restaurant.validators.js";
import { upload } from "../../middleware/upload.js";

const router = Router();

// Public routes
router.get("/", listRestaurantsValidator, validate, restaurantController.listRestaurants);
router.get("/:restaurantId", restaurantController.getRestaurant);

// Protected — Restaurant Owner
router.use(authenticate); 

router.get(
  "/owner/my-restaurants",
  authorize("RESTAURANT_OWNER", "ADMIN"),
  restaurantController.getMyRestaurants
);

router.get(
  "/owner/restaurants/:restaurantId/analytics",
  authorize("RESTAURANT_OWNER", "ADMIN"),
  restaurantController.getOwnerAnalytics
);

router.post(
  "/apply",
  authorize("CUSTOMER"),
  upload.single("image"),
  createRestaurantValidator,
  validate,
  restaurantController.applyForRestaurant
);

router.post(
  "/",
  authorize("RESTAURANT_OWNER", "ADMIN"),
  upload.single("image"),
  createRestaurantValidator,
  validate,
  restaurantController.createRestaurant
);

router.patch(
  "/:restaurantId",
  authorize("RESTAURANT_OWNER", "ADMIN"),
  upload.single("image"),
  updateRestaurantValidator,
  validate,
  restaurantController.updateRestaurant
);

router.patch(
  "/:restaurantId/toggle-status",
  authorize("RESTAURANT_OWNER", "ADMIN"),
  restaurantController.toggleStatus
);

export default router;
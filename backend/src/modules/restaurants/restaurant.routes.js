// ============================================================
// src/modules/restaurants/restaurant.routes.js
// ============================================================

import { Router } from "express";
import * as restaurantController from "./restaurant.controller.js";
import { authenticate, authorize } from "../../middleware/auth.js";
import validate from "../../middleware/validate.js";
import {
  createRestaurantValidator,
  updateRestaurantValidator,
  listRestaurantsValidator,
} from "../../validators/restaurant.validators.js";

const router = Router();

// Public routes
router.get("/", listRestaurantsValidator, validate, restaurantController.listRestaurants);
router.get("/:restaurantId", restaurantController.getRestaurant);

// Protected — Restaurant Owner
router.use(authenticate); // All routes below require auth

router.get(
  "/owner/my-restaurants",
  authorize("RESTAURANT_OWNER", "ADMIN"),
  restaurantController.getMyRestaurants
);

router.post(
  "/",
  authorize("RESTAURANT_OWNER", "ADMIN"),
  createRestaurantValidator,
  validate,
  restaurantController.createRestaurant
);

router.patch(
  "/:restaurantId",
  authorize("RESTAURANT_OWNER", "ADMIN"),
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
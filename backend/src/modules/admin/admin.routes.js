// ============================================================
// src/modules/admin/admin.routes.js
// ============================================================
// ALL routes here require:
//   1. authenticate  — valid JWT access token
//   2. authorize("ADMIN") — role must be ADMIN
//
// This double-guard is intentional. authenticate confirms
// WHO the user is. authorize confirms they have ADMIN role.
// Neither alone is sufficient.
// ============================================================

import { Router } from "express";
import * as adminController from "./admin.controller.js";
import { authenticate, authorize } from "../../middleware/auth.js";
import validate from "../../middleware/validate.js";
import {
  listUsersValidator,
  listAllOrdersValidator,
  restaurantApprovalValidator,
} from "../../validators/admin.validators.js";

const router = Router();

// Lock entire admin router — every route below requires ADMIN
router.use(authenticate, authorize("ADMIN"));

// ─── Stats ────────────────────────────────────────────────────
router.get("/stats", adminController.getPlatformStats);

// ─── Restaurant Management ────────────────────────────────────
router.get("/restaurants", adminController.getAllRestaurants);
router.get("/restaurants/pending", adminController.getPendingRestaurants);
router.patch(
  "/restaurants/:restaurantId/approval",
  restaurantApprovalValidator,
  validate,
  adminController.approveOrRejectRestaurant
);

// ─── User Management ──────────────────────────────────────────
router.get("/users", listUsersValidator, validate, adminController.getAllUsers);
router.get("/users/:userId", adminController.getUserById);
router.patch("/users/:userId/toggle-status", adminController.toggleUserStatus);

// ─── Order Management ─────────────────────────────────────────
router.get(
  "/orders",
  listAllOrdersValidator,
  validate,
  adminController.getAllOrders
);

export default router;
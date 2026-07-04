// ============================================================
// src/validators/admin.validators.js
// ============================================================

import { query, body, param } from "express-validator";

export const listUsersValidator = [
  query("role")
    .optional()
    .isIn(["CUSTOMER", "RESTAURANT_OWNER", "DELIVERY_PARTNER", "ADMIN"])
    .withMessage("Invalid role filter."),

  query("isActive")
    .optional()
    .isIn(["true", "false"])
    .withMessage("isActive must be true or false."),

  query("search")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Search term too long."),

  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer."),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100."),
];

export const listAllOrdersValidator = [
  query("status")
    .optional()
    .isIn([
      "PENDING",
      "CONFIRMED",
      "PREPARING",
      "READY_FOR_PICKUP",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
      "CANCELLED",
      "REJECTED",
    ])
    .withMessage("Invalid order status filter."),

  query("restaurantId")
    .optional()
    .isUUID()
    .withMessage("Invalid restaurant ID."),

  query("from")
    .optional()
    .isISO8601()
    .withMessage("Invalid date format. Use ISO 8601 (e.g. 2024-01-01)."),

  query("to")
    .optional()
    .isISO8601()
    .withMessage("Invalid date format. Use ISO 8601."),

  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer."),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100."),
];

export const restaurantApprovalValidator = [
  body("action")
    .isIn(["approve", "reject"])
    .withMessage("Action must be 'approve' or 'reject'."),

  body("reason")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Reason cannot exceed 500 characters."),
];
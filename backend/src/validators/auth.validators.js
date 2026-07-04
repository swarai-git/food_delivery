// ============================================================
// src/validators/auth.validators.js — Auth input validation rules
// ============================================================
// WHY: Validation rules kept separate from routes keeps route
// files readable and allows rules to be reused across routes.
// WHY express-validator over Zod: express-validator integrates
// directly with Express middleware chain — no transformation step.
// ============================================================

import { body } from "express-validator";

export const registerValidator = [
  body("name")
    .trim()
    .notEmpty().withMessage("Name is required.")
    .isLength({ min: 2, max: 60 }).withMessage("Name must be 2-60 characters."),

  body("email")
    .trim()
    .notEmpty().withMessage("Email is required.")
    .isEmail().withMessage("Must be a valid email address.")
    .normalizeEmail(),

  body("password")
    .notEmpty().withMessage("Password is required.")
    .isLength({ min: 8 }).withMessage("Password must be at least 8 characters.")
    .matches(/[A-Z]/).withMessage("Password must contain at least one uppercase letter.")
    .matches(/[0-9]/).withMessage("Password must contain at least one number."),

  body("phone")
    .optional()
    .matches(/^[6-9]\d{9}$/).withMessage("Must be a valid 10-digit Indian mobile number."),

  body("role")
    .optional()
    .isIn(["CUSTOMER", "RESTAURANT_OWNER"]).withMessage("Invalid role."),
];

export const loginValidator = [
  body("email")
    .trim()
    .notEmpty().withMessage("Email is required.")
    .isEmail().withMessage("Must be a valid email address.")
    .normalizeEmail(),

  body("password")
    .notEmpty().withMessage("Password is required."),
];

export const changePasswordValidator = [
  body("currentPassword")
    .notEmpty().withMessage("Current password is required."),

  body("newPassword")
    .notEmpty().withMessage("New password is required.")
    .isLength({ min: 8 }).withMessage("Password must be at least 8 characters.")
    .matches(/[A-Z]/).withMessage("Must contain at least one uppercase letter.")
    .matches(/[0-9]/).withMessage("Must contain at least one number."),
];
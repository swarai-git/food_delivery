// ============================================================
// src/validators/user.validators.js
// ============================================================

import { body } from "express-validator";

export const updateProfileValidator = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage("Name must be 2–60 characters."),

  body("phone")
    .optional()
    .matches(/^[6-9]\d{9}$/)
    .withMessage("Must be a valid 10-digit Indian mobile number."),
];

export const changePasswordValidator = [
  body("currentPassword")
    .notEmpty()
    .withMessage("Current password is required."),

  body("newPassword")
    .notEmpty()
    .withMessage("New password is required.")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters.")
    .matches(/[A-Z]/)
    .withMessage("Must contain at least one uppercase letter.")
    .matches(/[0-9]/)
    .withMessage("Must contain at least one number.")
    .custom((value, { req }) => {
      if (value === req.body.currentPassword) {
        throw new Error("New password must be different from current password.");
      }
      return true;
    }),
];

export const addAddressValidator = [
  body("label")
    .optional()
    .trim()
    .isIn(["Home", "Work", "Other"])
    .withMessage("Label must be Home, Work, or Other."),

  body("line1")
    .trim()
    .notEmpty()
    .withMessage("Address line 1 is required."),

  body("line2")
    .optional()
    .trim(),

  body("city")
    .trim()
    .notEmpty()
    .withMessage("City is required."),

  body("state")
    .trim()
    .notEmpty()
    .withMessage("State is required."),

  body("pincode")
    .trim()
    .notEmpty()
    .matches(/^\d{6}$/)
    .withMessage("Must be a valid 6-digit pincode."),

  body("latitude")
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage("Invalid latitude."),

  body("longitude")
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage("Invalid longitude."),

  body("isDefault")
    .optional()
    .isBoolean()
    .withMessage("isDefault must be true or false."),
];

export const updateAddressValidator = [
  body("label")
    .optional()
    .isIn(["Home", "Work", "Other"])
    .withMessage("Label must be Home, Work, or Other."),

  body("line1").optional().trim().notEmpty().withMessage("Address line 1 cannot be empty."),
  body("city").optional().trim().notEmpty().withMessage("City cannot be empty."),
  body("state").optional().trim().notEmpty().withMessage("State cannot be empty."),

  body("pincode")
    .optional()
    .matches(/^\d{6}$/)
    .withMessage("Must be a valid 6-digit pincode."),
];
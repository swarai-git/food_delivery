// ============================================================
// src/validators/restaurant.validators.js
// ============================================================

import { body, query } from "express-validator";

export const createRestaurantValidator = [
  body("name")
    .trim()
    .notEmpty().withMessage("Restaurant name is required.")
    .isLength({ max: 100 }).withMessage("Name cannot exceed 100 characters."),

  body("cuisineType")
    .trim()
    .notEmpty().withMessage("Cuisine type is required."),

  body("address")
    .trim()
    .notEmpty().withMessage("Address is required."),

  body("city")
    .trim()
    .notEmpty().withMessage("City is required."),

  body("pincode")
    .trim()
    .notEmpty().withMessage("Pincode is required.")
    .matches(/^\d{6}$/).withMessage("Invalid 6-digit pincode."),

  body("minOrderAmount")
    .optional()
    .isFloat({ min: 0 }).withMessage("Minimum order amount must be a positive number."),

  body("deliveryFee")
    .optional()
    .isFloat({ min: 0 }).withMessage("Delivery fee must be a positive number."),

  body("avgDeliveryTime")
    .optional()
    .isInt({ min: 5, max: 120 }).withMessage("Delivery time must be between 5 and 120 minutes."),
];

export const updateRestaurantValidator = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 }).withMessage("Name must be 2-100 characters."),

  body("minOrderAmount")
    .optional()
    .isFloat({ min: 0 }).withMessage("Must be a positive number."),

  body("deliveryFee")
    .optional()
    .isFloat({ min: 0 }).withMessage("Must be a positive number."),
];

export const listRestaurantsValidator = [
  query("city")
    .optional()
    .trim(),

  query("cuisine")
    .optional()
    .trim(),

  query("page")
    .optional()
    .isInt({ min: 1 }).withMessage("Page must be a positive integer."),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 }).withMessage("Limit must be between 1 and 50."),
];
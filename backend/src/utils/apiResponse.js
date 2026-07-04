// ============================================================
// src/utils/apiResponse.js — Standardized API response helpers
// ============================================================
// WHY: Every API should return a consistent shape. If your
// success response is { data: ... } sometimes and { result: ... }
// other times, the frontend becomes unpredictable. This utility
// enforces a contract: every response has { success, message, data }.
// ============================================================

/**
 * Send a success response
 * @param {Response} res - Express response object
 * @param {number} statusCode - HTTP status code
 * @param {string} message - Human-readable message
 * @param {*} data - Response payload
 */
export const sendSuccess = (res, statusCode, message, data = null) => {
  const response = {
    success: true,
    message,
  };

  if (data !== null) {
    response.data = data;
  }

  return res.status(statusCode).json(response);
};

/**
 * Send an error response
 * @param {Response} res - Express response object
 * @param {number} statusCode - HTTP status code
 * @param {string} message - Error message
 * @param {*} errors - Optional detailed errors (e.g. validation errors)
 */
export const sendError = (res, statusCode, message, errors = null) => {
  const response = {
    success: false,
    message,
  };

  if (errors !== null) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
};
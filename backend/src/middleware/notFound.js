// ============================================================
// src/middleware/notFound.js — 404 handler for unknown routes
// ============================================================
// WHY: Express sends an HTML 404 page by default for unknown
// routes. In an API, every response should be JSON — including
// 404s. This middleware sits at the BOTTOM of route definitions
// and catches anything that didn't match.
// ============================================================

import AppError from "../utils/AppError.js";

const notFound = (req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

export default notFound;
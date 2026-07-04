// ============================================================
// src/middleware/errorHandler.js — Global error handler
// ============================================================
// WHY CENTRALIZED: Instead of try/catch + res.json(error) in
// every controller, errors bubble up via next(error) and land
// here. One place handles all error formatting, logging, and
// differentiation between operational vs programmer errors.
// ============================================================

import AppError from "../utils/AppError.js";

// ─── Specific Prisma/DB error handlers ──────────────────────

const handlePrismaUniqueViolation = (error) => {
  // Prisma throws P2002 when a unique constraint is violated
  // e.g. duplicate email on registration
  const field = error.meta?.target?.join(", ") || "field";
  return new AppError(`A record with this ${field} already exists.`, 409);
};

const handlePrismaNotFound = () => {
  return new AppError("The requested record was not found.", 404);
};

const handlePrismaForeignKey = () => {
  return new AppError("Referenced resource does not exist.", 400);
};

// ─── JWT error handlers ─────────────────────────────────────

const handleJWTError = () => {
  return new AppError("Invalid token. Please log in again.", 401);
};

const handleJWTExpiredError = () => {
  return new AppError("Your session has expired. Please log in again.", 401);
};

// ─── Development error — full details ───────────────────────
const sendDevError = (err, res) => {
  res.status(err.statusCode || 500).json({
    success: false,
    status: err.status,
    message: err.message,
    stack: err.stack,
    error: err,
  });
};

// ─── Production error — safe details only ───────────────────
const sendProdError = (err, res) => {
  // Operational errors (AppError instances) are safe to expose
  if (err.isOperational) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
  } else {
    // Programmer bug or unknown error — don't expose internals
    console.error("UNHANDLED ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again later.",
    });
  }
};

// ─── Main error handler (must have 4 params for Express) ────
const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  if (process.env.NODE_ENV === "development") {
    sendDevError(err, res);
  } else {
    let error = { ...err, message: err.message };

    // Map known error types to clean AppErrors
    if (error.code === "P2002") error = handlePrismaUniqueViolation(error);
    if (error.code === "P2025") error = handlePrismaNotFound();
    if (error.code === "P2003") error = handlePrismaForeignKey();
    if (error.name === "JsonWebTokenError") error = handleJWTError();
    if (error.name === "TokenExpiredError") error = handleJWTExpiredError();

    sendProdError(error, res);
  }
};

export default errorHandler;
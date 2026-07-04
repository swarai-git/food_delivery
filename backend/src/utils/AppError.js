// ============================================================
// src/utils/AppError.js — Custom error class
// ============================================================
// WHY: Node's built-in Error doesn't carry HTTP status codes.
// By extending Error with a statusCode, our error handler
// middleware can send the correct HTTP status without any
// extra logic in controllers. This keeps controllers clean —
// they just throw, the middleware handles the response.
// ============================================================

class AppError extends Error {
  constructor(message, statusCode) {
    super(message);

    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith("4") ? "fail" : "error";

    // isOperational = true means this is a known, expected error
    // (bad input, not found, etc.) vs a programmer bug.
    // The global error handler uses this to decide whether to
    // expose the message or return a generic "something went wrong".
    this.isOperational = true;

    // Captures the stack trace without AppError itself in it
    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
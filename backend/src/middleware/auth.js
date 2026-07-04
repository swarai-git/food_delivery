// ============================================================
// src/middleware/auth.js — Authentication & Authorization
// ============================================================
// WHY SPLIT: authenticate() verifies who the user IS.
//            authorize() verifies what they can DO.
// These are two separate concerns and should be separate
// middleware functions chained on routes that need both.
//
// Usage:
//   router.get("/admin", authenticate, authorize("ADMIN"), handler)
//   router.get("/profile", authenticate, handler)
// ============================================================

import { verifyAccessToken } from "../utils/jwt.js";
import prisma from "../config/database.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

/**
 * Verify JWT access token from Authorization header
 * Attaches { userId, email, role } to req.user on success
 */
export const authenticate = asyncHandler(async (req, res, next) => {
  // 1. Check for token in header
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError("Authentication required. Please log in.", 401);
  }

  const token = authHeader.split(" ")[1];

  // 2. Verify token signature + expiry
  const decoded = verifyAccessToken(token);

  // 3. Check user still exists (could be deleted after token issued)
  // WHY: Tokens are stateless — we must verify the user is still valid
  const user = await prisma.user.findUnique({
    where: { id: decoded.userId },
    select: { id: true, email: true, role: true, isActive: true },
  });

  if (!user) {
    throw new AppError("User no longer exists.", 401);
  }

  if (!user.isActive) {
    throw new AppError("Your account has been deactivated.", 401);
  }

  // 4. Attach user to request for downstream handlers
  req.user = user;
  next();
});

/**
 * Role-based authorization — call AFTER authenticate
 * @param {...string} roles - Allowed roles (variadic)
 *
 * Usage:
 *   authorize("ADMIN")
 *   authorize("RESTAURANT_OWNER", "ADMIN")
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError("Authentication required.", 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(
          `Access denied. Requires role: ${roles.join(" or ")}`,
          403
        )
      );
    }

    next();
  };
};
// ============================================================
// src/utils/jwt.js — JWT token utilities
// ============================================================
// WHY TWO TOKENS:
// - Access token: Short-lived (15min). Used on every API call.
//   If stolen, expires fast. Never stored in localStorage.
// - Refresh token: Long-lived (7d). Used ONLY to get new access
//   tokens. Stored in HttpOnly cookie — JS can't read it.
//   Hashed copy stored in DB for revocation support.
//
// This is the industry-standard stateless auth pattern.
// ============================================================

import jwt from "jsonwebtoken";
import crypto from "crypto";

/**
 * Generate a short-lived access token
 * Contains user id and role (for authorization in middleware)
 */
export const generateAccessToken = (user) => {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      role: user.role,
    },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m" }
  );
};

/**
 * Generate a long-lived refresh token
 * Contains minimal payload — just enough to look up the user
 */
export const generateRefreshToken = (user) => {
  return jwt.sign(
    { userId: user.id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d" }
  );
};

/**
 * Verify an access token — throws if invalid or expired
 */
export const verifyAccessToken = (token) => {
  return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
};

/**
 * Verify a refresh token — throws if invalid or expired
 */
export const verifyRefreshToken = (token) => {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
};

/**
 * Hash a refresh token for DB storage
 * WHY: We don't store raw tokens in DB (same reason as passwords).
 * If DB is compromised, attackers can't use the hashed token.
 */
export const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

/**
 * Set refresh token as HttpOnly cookie
 * WHY HttpOnly: JS (XSS attacks) can't read HttpOnly cookies.
 * Secure: only sent over HTTPS in production.
 */
export const setRefreshTokenCookie = (res, refreshToken) => {
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
  });
};

/**
 * Clear the refresh token cookie on logout
 */
export const clearRefreshTokenCookie = (res) => {
  res.cookie("refreshToken", "", {
    httpOnly: true,
    expires: new Date(0),
  });
};
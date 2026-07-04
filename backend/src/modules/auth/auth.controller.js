// ============================================================
// src/modules/auth/auth.controller.js — Auth HTTP handlers
// ============================================================
// WHY THIN CONTROLLERS: Controllers only handle HTTP concerns:
// - Extract data from req
// - Call the service
// - Send response via res
// All business logic lives in the service.
// This makes the service testable and the controller replaceable.
// ============================================================

import * as authService from "./auth.service.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import { HTTP_STATUS } from "../../config/constants.js";
import {
  setRefreshTokenCookie,
  clearRefreshTokenCookie,
} from "../../utils/jwt.js";
import asyncHandler from "../../utils/asyncHandler.js";

// POST /api/v1/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, role } = req.body;

  const { user, accessToken, refreshToken } = await authService.registerUser({
    name,
    email,
    password,
    phone,
    role,
  });

  // Refresh token → HttpOnly cookie (JS can't read it)
  setRefreshTokenCookie(res, refreshToken);

  sendSuccess(res, HTTP_STATUS.CREATED, "Account created successfully.", {
    user,
    accessToken, // Access token in response body (frontend stores in memory)
  });
});

// POST /api/v1/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const { user, accessToken, refreshToken } = await authService.loginUser({
    email,
    password,
  });

  setRefreshTokenCookie(res, refreshToken);

  sendSuccess(res, HTTP_STATUS.OK, "Logged in successfully.", {
    user,
    accessToken,
  });
});

// POST /api/v1/auth/refresh
export const refreshToken = asyncHandler(async (req, res) => {
  // Refresh token comes from HttpOnly cookie, not body
  const incomingRefreshToken = req.cookies.refreshToken;

  const { accessToken, refreshToken: newRefreshToken } =
    await authService.refreshAccessToken(incomingRefreshToken);

  setRefreshTokenCookie(res, newRefreshToken);

  sendSuccess(res, HTTP_STATUS.OK, "Token refreshed.", { accessToken });
});

// POST /api/v1/auth/logout
export const logout = asyncHandler(async (req, res) => {
  // req.user set by authenticate middleware
  await authService.logoutUser(req.user.id);

  clearRefreshTokenCookie(res);

  sendSuccess(res, HTTP_STATUS.OK, "Logged out successfully.");
});

// GET /api/v1/auth/me
export const getMe = asyncHandler(async (req, res) => {
  // req.user already contains { id, email, role } from authenticate
  sendSuccess(res, HTTP_STATUS.OK, "Current user retrieved.", {
    user: req.user,
  });
});
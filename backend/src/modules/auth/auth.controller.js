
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

  const { user, message } = await authService.registerUser({
    name,
    email,
    password,
    phone,
    role,
  });

  sendSuccess(res, HTTP_STATUS.CREATED, message, {
    user,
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
  const userId = req.user.id; // from auth middleware

  await authService.logoutUser(userId);
  clearRefreshTokenCookie(res);

  sendSuccess(res, HTTP_STATUS.OK, "Logged out successfully.");
});

// POST /api/v1/auth/verify-email
export const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.body;
  
  const { message } = await authService.verifyEmail(token);
  
  sendSuccess(res, HTTP_STATUS.OK, message);
});

// POST /api/v1/auth/resend-verification
export const resendVerificationEmail = asyncHandler(async (req, res) => {
  const { email } = req.body;
  
  const { message } = await authService.resendVerificationEmail(email);
  
  sendSuccess(res, HTTP_STATUS.OK, message);
});

// GET /api/v1/auth/me
export const getMe = asyncHandler(async (req, res) => {
  // req.user already contains { id, email, role } from authenticate
  sendSuccess(res, HTTP_STATUS.OK, "Current user retrieved.", {
    user: req.user,
  });
});
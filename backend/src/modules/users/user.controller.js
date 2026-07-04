// ============================================================
// src/modules/users/user.controller.js
// ============================================================

import * as userService from "./user.service.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import { HTTP_STATUS } from "../../config/constants.js";
import { clearRefreshTokenCookie } from "../../utils/jwt.js";
import asyncHandler from "../../utils/asyncHandler.js";

// ─── Profile ──────────────────────────────────────────────────

// GET /api/v1/users/profile
export const getProfile = asyncHandler(async (req, res) => {
  const user = await userService.getProfile(req.user.id);
  sendSuccess(res, HTTP_STATUS.OK, "Profile retrieved.", { user });
});

// PATCH /api/v1/users/profile
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  const user = await userService.updateProfile(req.user.id, { name, phone });
  sendSuccess(res, HTTP_STATUS.OK, "Profile updated.", { user });
});

// ─── Password ─────────────────────────────────────────────────

// PATCH /api/v1/users/change-password
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  await userService.changePassword(req.user.id, { currentPassword, newPassword });

  // Clear refresh token cookie — user must log in again on all devices
  clearRefreshTokenCookie(res);

  sendSuccess(
    res,
    HTTP_STATUS.OK,
    "Password changed successfully. Please log in again."
  );
});

// ─── Deactivate ───────────────────────────────────────────────

// DELETE /api/v1/users/account
export const deactivateAccount = asyncHandler(async (req, res) => {
  const { password } = req.body;
  await userService.deactivateAccount(req.user.id, password);

  clearRefreshTokenCookie(res);

  sendSuccess(res, HTTP_STATUS.OK, "Account deactivated successfully.");
});

// ─── Addresses ────────────────────────────────────────────────

// GET /api/v1/users/addresses
export const getAddresses = asyncHandler(async (req, res) => {
  const addresses = await userService.getAddresses(req.user.id);
  sendSuccess(res, HTTP_STATUS.OK, "Addresses retrieved.", { addresses });
});

// POST /api/v1/users/addresses
export const addAddress = asyncHandler(async (req, res) => {
  const address = await userService.addAddress(req.user.id, req.body);
  sendSuccess(res, HTTP_STATUS.CREATED, "Address added.", { address });
});

// PATCH /api/v1/users/addresses/:addressId
export const updateAddress = asyncHandler(async (req, res) => {
  const address = await userService.updateAddress(
    req.params.addressId,
    req.user.id,
    req.body
  );
  sendSuccess(res, HTTP_STATUS.OK, "Address updated.", { address });
});

// DELETE /api/v1/users/addresses/:addressId
export const deleteAddress = asyncHandler(async (req, res) => {
  await userService.deleteAddress(req.params.addressId, req.user.id);
  sendSuccess(res, HTTP_STATUS.OK, "Address deleted.");
});

// PATCH /api/v1/users/addresses/:addressId/set-default
export const setDefaultAddress = asyncHandler(async (req, res) => {
  const address = await userService.setDefaultAddress(
    req.params.addressId,
    req.user.id
  );
  sendSuccess(res, HTTP_STATUS.OK, "Default address updated.", { address });
});
// ============================================================
// src/modules/admin/admin.controller.js
// ============================================================

import * as adminService from "./admin.service.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import { HTTP_STATUS } from "../../config/constants.js";
import asyncHandler from "../../utils/asyncHandler.js";

// ─── Restaurant Management ────────────────────────────────────

// GET /api/v1/admin/restaurants/pending
export const getPendingRestaurants = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const result = await adminService.getPendingRestaurants({ page, limit });
  sendSuccess(res, HTTP_STATUS.OK, "Pending restaurants retrieved.", result);
});

// GET /api/v1/admin/restaurants
export const getAllRestaurants = asyncHandler(async (req, res) => {
  const { page, limit, isApproved } = req.query;
  const result = await adminService.getAllRestaurants({ page, limit, isApproved });
  sendSuccess(res, HTTP_STATUS.OK, "All restaurants retrieved.", result);
});

// PATCH /api/v1/admin/restaurants/:restaurantId/approval
export const approveOrRejectRestaurant = asyncHandler(async (req, res) => {
  const result = await adminService.approveOrRejectRestaurant(
    req.params.restaurantId,
    req.body
  );

  const message =
    result.action === "approve"
      ? "Restaurant approved successfully."
      : "Restaurant rejected.";

  sendSuccess(res, HTTP_STATUS.OK, message, result);
});

// ─── User Management ──────────────────────────────────────────

// GET /api/v1/admin/users
export const getAllUsers = asyncHandler(async (req, res) => {
  const { role, isActive, search, page, limit } = req.query;
  const result = await adminService.getAllUsers({ role, isActive, search, page, limit });
  sendSuccess(res, HTTP_STATUS.OK, "Users retrieved.", result);
});

// GET /api/v1/admin/users/:userId
export const getUserById = asyncHandler(async (req, res) => {
  const user = await adminService.getUserById(req.params.userId);
  sendSuccess(res, HTTP_STATUS.OK, "User retrieved.", { user });
});

// PATCH /api/v1/admin/users/:userId/toggle-status
export const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await adminService.toggleUserStatus(
    req.user.id,
    req.params.userId
  );

  const message = user.isActive
    ? "User account activated."
    : "User account deactivated.";

  sendSuccess(res, HTTP_STATUS.OK, message, { user });
});

// ─── Order Management ─────────────────────────────────────────

// GET /api/v1/admin/orders
export const getAllOrders = asyncHandler(async (req, res) => {
  const { status, restaurantId, from, to, page, limit } = req.query;
  const result = await adminService.getAllOrders({
    status,
    restaurantId,
    from,
    to,
    page,
    limit,
  });
  sendSuccess(res, HTTP_STATUS.OK, "All orders retrieved.", result);
});

// ─── Platform Stats ───────────────────────────────────────────

// GET /api/v1/admin/stats
export const getPlatformStats = asyncHandler(async (req, res) => {
  const stats = await adminService.getPlatformStats();
  sendSuccess(res, HTTP_STATUS.OK, "Platform stats retrieved.", { stats });
});
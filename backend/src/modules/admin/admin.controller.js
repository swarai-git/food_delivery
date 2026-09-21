
import * as adminService from "./admin.service.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import { HTTP_STATUS } from "../../config/constants.js";
import asyncHandler from "../../utils/asyncHandler.js";

// Restaurant Management


export const getPendingRestaurants = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const result = await adminService.getPendingRestaurants({ page, limit });
  sendSuccess(res, HTTP_STATUS.OK, "Pending restaurants retrieved.", result);
});


export const getAllRestaurants = asyncHandler(async (req, res) => {
  const { page, limit, isApproved } = req.query;
  const result = await adminService.getAllRestaurants({ page, limit, isApproved });
  sendSuccess(res, HTTP_STATUS.OK, "All restaurants retrieved.", result);
});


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

// User Management


export const getAllUsers = asyncHandler(async (req, res) => {
  const { role, isActive, search, page, limit } = req.query;
  const result = await adminService.getAllUsers({ role, isActive, search, page, limit });
  sendSuccess(res, HTTP_STATUS.OK, "Users retrieved.", result);
});


export const getUserById = asyncHandler(async (req, res) => {
  const user = await adminService.getUserById(req.params.userId);
  sendSuccess(res, HTTP_STATUS.OK, "User retrieved.", { user });
});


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

// Order Management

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

// Platform Stats 

export const getPlatformStats = asyncHandler(async (req, res) => {
  const stats = await adminService.getPlatformStats();
  sendSuccess(res, HTTP_STATUS.OK, "Platform stats retrieved.", { stats });
});

export const getAnalytics = asyncHandler(async (req, res) => {
  const { range } = req.query; // e.g. "7d" or "30d"
  const analytics = await adminService.getAnalytics({ range });
  sendSuccess(res, HTTP_STATUS.OK, "Analytics retrieved.", analytics);
});


export const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, phone, role } = req.body;

  // Validate role — admin can only create these roles
  const allowedRoles = ["CUSTOMER", "RESTAURANT_OWNER", "DELIVERY_PARTNER"];
  if (!allowedRoles.includes(role)) {
    return res.status(400).json({
      success: false,
      message: `Invalid role. Must be one of: ${allowedRoles.join(", ")}`,
    });
  }

  const result = await adminService.createUser({
    name,
    email,
    password,
    phone,
    role,
    createdBy: req.user.id,
  });

  sendSuccess(res, HTTP_STATUS.CREATED, `${role} account created successfully.`, result);
});
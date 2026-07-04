// ============================================================
// src/modules/orders/order.controller.js
// ============================================================

import * as orderService from "./order.service.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import { HTTP_STATUS } from "../../config/constants.js";
import asyncHandler from "../../utils/asyncHandler.js";

export const placeOrder = asyncHandler(async (req, res) => {
  const { addressId, paymentMethod, specialInstructions } = req.body;

  const order = await orderService.placeOrder(req.user.id, {
    addressId,
    paymentMethod,
    specialInstructions,
  });

  sendSuccess(res, HTTP_STATUS.CREATED, "Order placed successfully.", { order });
});

export const getOrderHistory = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const result = await orderService.getOrderHistory(req.user.id, { page, limit });
  sendSuccess(res, HTTP_STATUS.OK, "Order history retrieved.", result);
});

export const getOrder = asyncHandler(async (req, res) => {
  const order = await orderService.getOrderById(req.params.orderId, req.user.id);
  sendSuccess(res, HTTP_STATUS.OK, "Order retrieved.", { order });
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await orderService.cancelOrder(req.params.orderId, req.user.id);
  sendSuccess(res, HTTP_STATUS.OK, "Order cancelled.", { order });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const order = await orderService.updateOrderStatus(
    req.params.orderId,
    req.user.id,
    status
  );
  sendSuccess(res, HTTP_STATUS.OK, "Order status updated.", { order });
});
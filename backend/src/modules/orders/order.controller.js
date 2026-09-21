
import * as orderService from "./order.service.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import { HTTP_STATUS } from "../../config/constants.js";
import asyncHandler from "../../utils/asyncHandler.js";
import { assignDeliveryAgent } from "../delivery/dispatch.service.js";

import {
  notifyNewOrder,
  notifyOrderStatus,
} from "../notification/notification.service.js";

export const placeOrder = asyncHandler(async (req, res) => {
  const { addressId, paymentMethod, specialInstructions } = req.body;

  const order = await orderService.placeOrder(req.user.id, {
    addressId,
    paymentMethod,
    specialInstructions,
  });

  notifyNewOrder(order);

  sendSuccess(
    res,
    HTTP_STATUS.CREATED,
    "Order placed successfully.",
    { order }
  );
});

export const getOrderHistory = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;

  const result = await orderService.getOrderHistory(req.user.id, {
    page,
    limit,
  });

  sendSuccess(
    res,
    HTTP_STATUS.OK,
    "Order history retrieved.",
    result
  );
});

export const getOrder = asyncHandler(async (req, res) => {
  const order = await orderService.getOrderById(
    req.params.orderId,
    req.user.id,
    req.user.role
  );

  sendSuccess(
    res,
    HTTP_STATUS.OK,
    "Order retrieved.",
    { order }
  );
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await orderService.cancelOrder(
    req.params.orderId,
    req.user.id
  );

  notifyOrderStatus(order);

  sendSuccess(
    res,
    HTTP_STATUS.OK,
    "Order cancelled.",
    { order }
  );
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  const order = await orderService.updateOrderStatus(
    req.params.orderId,
    req.user.id,
    status
  );
  notifyOrderStatus(order);

  sendSuccess(
    res,
    HTTP_STATUS.OK,
    "Order status updated.",
    { order }
  );
});


export const getRestaurantOrders = asyncHandler(async (req, res) => {
  const { status, page, limit } = req.query;

  const result = await orderService.getRestaurantOrders(req.user.id, {
    status: status || undefined,
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 20,
  });

  sendSuccess(
    res,
    HTTP_STATUS.OK,
    "Restaurant orders fetched.",
    result
  );
});

// ─────────────────────────────────────────────────────────────
// ACCEPT ORDER
// ─────────────────────────────────────────────────────────────
export const acceptOrder = asyncHandler(async (req, res) => {
  const order = await orderService.updateOrderStatus(
    req.params.orderId,
    req.user.id,
    "CONFIRMED"
  );
  notifyOrderStatus(order);

  sendSuccess(
    res,
    HTTP_STATUS.OK,
    "Order accepted. Start preparing when ready.",
    { order }
  );
});

export const rejectOrder = asyncHandler(async (req, res) => {
  const order = await orderService.updateOrderStatus(
    req.params.orderId,
    req.user.id,
    "REJECTED"
  );
  notifyOrderStatus(order);

  sendSuccess(
    res,
    HTTP_STATUS.OK,
    "Order rejected.",
    { order }
  );
});

export const startPreparing = asyncHandler(async (req, res) => {
  const order = await orderService.updateOrderStatus(
    req.params.orderId,
    req.user.id,
    "PREPARING"
  );
  notifyOrderStatus(order);

  sendSuccess(
    res,
    HTTP_STATUS.OK,
    "Cooking started.",
    { order }
  );
});


export const markReady = asyncHandler(async (req, res) => {
  let order = await orderService.updateOrderStatus(
    req.params.orderId,
    req.user.id,
    "READY_FOR_PICKUP"
  );
  notifyOrderStatus(order);

  sendSuccess(
    res,
    HTTP_STATUS.OK,
    "Order is ready for pickup.",
    { order }
  );
});

export const pickupOrder = asyncHandler(async (req, res) => {
  const order = await orderService.agentPickupOrder(
    req.params.orderId,
    req.user.id
  );
  notifyOrderStatus(order);

  sendSuccess(
    res,
    HTTP_STATUS.OK,
    "Order picked up. Starting delivery.",
    { order }
  );
});

export const deliverOrder = asyncHandler(async (req, res) => {
  const order = await orderService.markDelivered(
    req.params.orderId,
    req.user.id
  );
  notifyOrderStatus(order);

  sendSuccess(
    res,
    HTTP_STATUS.OK,
    "Order delivered successfully.",
    { order }
  );
});

export const getInvoice = asyncHandler(async (req, res) => {
  const result = await orderService.getInvoice(req.params.orderId, req.user.id);
  
  if (result.status === "GENERATING") {
    return res.status(202).json({
      success: true,
      message: "Invoice is being generated",
    });
  }

  return res.status(200).json({
    success: true,
    data: {
      pdfUrl: result.pdfUrl,
    }
  });
});
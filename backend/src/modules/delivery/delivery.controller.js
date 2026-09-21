

import asyncHandler    from "../../utils/asyncHandler.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import { HTTP_STATUS } from "../../config/constants.js";
import * as deliveryService from "./delivery.service.js";

// GET /api/v1/delivery/my-orders  (agent)
export const getMyOrders = asyncHandler(async (req, res) => {
  const result = await deliveryService.getAgentOrders(req.user.id);
  sendSuccess(res, HTTP_STATUS.OK, "Agent orders fetched.", result);
});

// GET /api/v1/delivery/profile  (agent)
export const getMyProfile = asyncHandler(async (req, res) => {
  const result = await deliveryService.getAgentByUserId(req.user.id);
  sendSuccess(res, HTTP_STATUS.OK, "Agent profile fetched.", result);
});

// PATCH /api/v1/delivery/availability  (agent)
export const updateAvailability = asyncHandler(async (req, res) => {
  const result = await deliveryService.updateAgentAvailability(
    req.user.id,
    req.body.status
  );
  sendSuccess(res, HTTP_STATUS.OK, "Availability updated.", result);
});

// POST /api/v1/delivery/orders/:orderId/deliver  (agent)
export const markDelivered = asyncHandler(async (req, res) => {
  const result = await deliveryService.markDelivered(
    req.params.orderId,
    req.user.id
  );
  sendSuccess(res, HTTP_STATUS.OK, "Order marked as delivered.", result);
});

// GET /api/v1/delivery/track/:orderId  (customer)
export const getTrackingInfo = asyncHandler(async (req, res) => {
  const result = await deliveryService.getCurrentLocation(
    req.params.orderId,
    req.user.id
  );
  sendSuccess(res, HTTP_STATUS.OK, "Tracking info fetched.", result);
});

// GET /api/v1/delivery/track/:orderId/history  (customer)
export const getLocationHistory = asyncHandler(async (req, res) => {
  const result = await deliveryService.getLocationHistory(req.params.orderId);
  sendSuccess(res, HTTP_STATUS.OK, "Location history fetched.", result);
});

// POST /api/v1/delivery/assign  (admin/owner)
export const assignAgent = asyncHandler(async (req, res) => {
  const { orderId, agentId } = req.body;
  const result = await deliveryService.assignDeliveryAgent(orderId, agentId);
  sendSuccess(res, HTTP_STATUS.OK, "Delivery agent assigned.", result);
});

// GET /api/v1/delivery/agents/available  (admin)
export const getAvailableAgents = asyncHandler(async (req, res) => {
  const result = await deliveryService.getAvailableAgents();
  sendSuccess(res, HTTP_STATUS.OK, "Available agents fetched.", result);
});

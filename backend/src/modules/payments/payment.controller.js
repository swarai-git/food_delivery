
import asyncHandler    from "../../utils/asyncHandler.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import { HTTP_STATUS } from "../../config/constants.js";
import * as paymentService from "./payment.service.js";

// POST /api/v1/payments/mock-verify
export const mockVerify = asyncHandler(async (req, res) => {
  const { orderId, mockPaymentId, mockOrderId } = req.body;
  const result = await paymentService.mockVerifyPayment({
    orderId,
    userId: req.user.id,
    mockPaymentId,
    mockOrderId,
  });
  sendSuccess(res, HTTP_STATUS.OK, "Mock payment verified successfully.", result);
});

// GET /api/v1/payments/history
export const getHistory = asyncHandler(async (req, res) => {
  const result = await paymentService.getPaymentHistory({
    userId: req.user.id,
    page:   parseInt(req.query.page)  || 1,
    limit:  parseInt(req.query.limit) || 10,
  });
  sendSuccess(res, HTTP_STATUS.OK, "Payment history fetched.", result);
});

// GET /api/v1/payments/order/:orderId
export const getByOrderId = asyncHandler(async (req, res) => {
  const result = await paymentService.getPaymentByOrderId({
    orderId: req.params.orderId,
    userId:  req.user.id,
    role:    req.user.role,
  });
  sendSuccess(res, HTTP_STATUS.OK, "Payment details fetched.", result);
});
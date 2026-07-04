// ============================================================
// src/modules/cart/cart.controller.js
// ============================================================

import * as cartService from "./cart.service.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import { HTTP_STATUS } from "../../config/constants.js";
import asyncHandler from "../../utils/asyncHandler.js";

export const getCart = asyncHandler(async (req, res) => {
  const result = await cartService.getCart(req.user.id);
  sendSuccess(res, HTTP_STATUS.OK, "Cart retrieved.", result);
});

export const addToCart = asyncHandler(async (req, res) => {
  const { menuItemId, quantity } = req.body;
  const cartItem = await cartService.addToCart(req.user.id, menuItemId, quantity);
  sendSuccess(res, HTTP_STATUS.OK, "Item added to cart.", { cartItem });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { menuItemId, quantity } = req.body;
  const result = await cartService.updateCartItem(req.user.id, menuItemId, quantity);

  if (!result) {
    return sendSuccess(res, HTTP_STATUS.OK, "Item removed from cart.");
  }

  sendSuccess(res, HTTP_STATUS.OK, "Cart updated.", { cartItem: result });
});

export const clearCart = asyncHandler(async (req, res) => {
  await cartService.clearCart(req.user.id);
  sendSuccess(res, HTTP_STATUS.OK, "Cart cleared.");
});
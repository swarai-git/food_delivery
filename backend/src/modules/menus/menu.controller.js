// ============================================================
// src/modules/menus/menu.controller.js
// ============================================================

import * as menuService from "./menu.service.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import { HTTP_STATUS } from "../../config/constants.js";
import asyncHandler from "../../utils/asyncHandler.js";

export const addMenuItem = asyncHandler(async (req, res) => {
  const item = await menuService.addMenuItem(
    req.params.restaurantId,
    req.user.id,
    req.body
  );
  sendSuccess(res, HTTP_STATUS.CREATED, "Menu item added.", { item });
});

export const getMenu = asyncHandler(async (req, res) => {
  const menu = await menuService.getMenuByRestaurant(req.params.restaurantId);
  sendSuccess(res, HTTP_STATUS.OK, "Menu retrieved.", { menu });
});

export const updateMenuItem = asyncHandler(async (req, res) => {
  const item = await menuService.updateMenuItem(
    req.params.menuItemId,
    req.params.restaurantId,
    req.user.id,
    req.body
  );
  sendSuccess(res, HTTP_STATUS.OK, "Menu item updated.", { item });
});

export const deleteMenuItem = asyncHandler(async (req, res) => {
  await menuService.deleteMenuItem(
    req.params.menuItemId,
    req.params.restaurantId,
    req.user.id
  );
  sendSuccess(res, HTTP_STATUS.OK, "Menu item removed.");
});
import * as restaurantService from "./restaurant.service.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import { HTTP_STATUS } from "../../config/constants.js";
import asyncHandler from "../../utils/asyncHandler.js";

export const applyForRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await restaurantService.createRestaurant(
    req.user.id,
    req.body,
    req.file
  );

  sendSuccess(
    res,
    HTTP_STATUS.CREATED,
    "Restaurant application submitted. Awaiting admin approval.",
    { restaurant }
  );
});

export const createRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await restaurantService.createRestaurant(
    req.user.id,
    req.body,
    req.file
  );

  sendSuccess(
    res,
    HTTP_STATUS.CREATED,
    "Restaurant created. Awaiting admin approval.",
    { restaurant }
  );
});

export const listRestaurants = asyncHandler(async (req, res) => {
  const { city, cuisine, page, limit } = req.query;

  const result = await restaurantService.listRestaurants({
    city,
    cuisine,
    page,
    limit,
  });

  sendSuccess(res, HTTP_STATUS.OK, "Restaurants retrieved.", result);
});

export const getRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await restaurantService.getRestaurantById(
    req.params.restaurantId
  );

  sendSuccess(res, HTTP_STATUS.OK, "Restaurant retrieved.", { restaurant });
});

export const updateRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await restaurantService.updateRestaurant(
    req.params.restaurantId,
    req.user.id,
    req.body,
    req.file
  );

  sendSuccess(res, HTTP_STATUS.OK, "Restaurant updated.", { restaurant });
});

export const toggleStatus = asyncHandler(async (req, res) => {
  const result = await restaurantService.toggleRestaurantStatus(
    req.params.restaurantId,
    req.user.id
  );

  sendSuccess(
    res,
    HTTP_STATUS.OK,
    `Restaurant is now ${result.isOpen ? "open" : "closed"}.`,
    result
  );
});

export const getMyRestaurants = asyncHandler(async (req, res) => {
  const restaurants = await restaurantService.getOwnerRestaurants(req.user.id);

  sendSuccess(res, HTTP_STATUS.OK, "Your restaurants retrieved.", {
    restaurants,
  });
});

//owner analytics
export const getOwnerAnalytics = asyncHandler(async (req, res) => {
  const { restaurantId } = req.params;
  const ownerId = req.user.id;
  const range = req.query.range || "7d";

  const data = await restaurantService.getOwnerAnalytics(ownerId, restaurantId, { range });

  sendSuccess(res, HTTP_STATUS.OK, "Owner analytics retrieved.", data);
});
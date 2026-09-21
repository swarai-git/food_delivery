
import AppError from "./AppError.js";
import { ORDER_STATUS } from "../config/orderStatus.js";

export const VALID_TRANSITIONS = Object.freeze({

  // Customer just placed order
  [ORDER_STATUS.PENDING]: [
    ORDER_STATUS.CONFIRMED,
    ORDER_STATUS.REJECTED,
    ORDER_STATUS.CANCELLED,
  ],

  // Restaurant accepted
  [ORDER_STATUS.CONFIRMED]: [
    ORDER_STATUS.PREPARING,
    ORDER_STATUS.CANCELLED,
  ],

  // Cooking in progress
  [ORDER_STATUS.PREPARING]: [
    ORDER_STATUS.READY_FOR_PICKUP,
  ],

  // Food is ready, dispatch can assign rider
  [ORDER_STATUS.READY_FOR_PICKUP]: [
    ORDER_STATUS.AGENT_ASSIGNED,
  ],

  // Rider has been assigned
  [ORDER_STATUS.AGENT_ASSIGNED]: [
    ORDER_STATUS.AGENT_ACCEPTED,
    ORDER_STATUS.READY_FOR_PICKUP, // rider rejected
  ],

  // Rider accepted delivery
  [ORDER_STATUS.AGENT_ACCEPTED]: [
    ORDER_STATUS.PICKED_UP,
  ],

  // Food collected from restaurant
  [ORDER_STATUS.PICKED_UP]: [
    ORDER_STATUS.OUT_FOR_DELIVERY,
  ],

  // Rider travelling
  [ORDER_STATUS.OUT_FOR_DELIVERY]: [
    ORDER_STATUS.ARRIVED_AT_CUSTOMER,
  ],

  // Rider reached customer
  [ORDER_STATUS.ARRIVED_AT_CUSTOMER]: [
    ORDER_STATUS.DELIVERED,
  ],

  // Final states
  [ORDER_STATUS.DELIVERED]: [],
  [ORDER_STATUS.CANCELLED]: [],
  [ORDER_STATUS.REJECTED]: [],

});


export const validateTransition = (currentStatus, nextStatus) => {

  const allowed = VALID_TRANSITIONS[currentStatus] ?? [];

  if (!allowed.includes(nextStatus)) {
    throw new AppError(
      `Invalid transition: ${currentStatus} → ${nextStatus}. ` +
      `Allowed: ${allowed.join(", ") || "none"}`,
      400
    );
  }

  return true;
};


export const canTransition = (currentStatus, nextStatus) => {
  const allowed = VALID_TRANSITIONS[currentStatus] ?? [];
  return allowed.includes(nextStatus);
};


export const getNextStatuses = (currentStatus) => {
  return VALID_TRANSITIONS[currentStatus] ?? [];
};

export const isTerminalStatus = (status) => {
  return [
    ORDER_STATUS.DELIVERED,
    ORDER_STATUS.CANCELLED,
    ORDER_STATUS.REJECTED,
  ].includes(status);
};

export const isActiveOrder = (status) => {
  return !isTerminalStatus(status);
};


export const STATUS_LABELS = Object.freeze({

  [ORDER_STATUS.PENDING]: "Pending",
  [ORDER_STATUS.CONFIRMED]: "Confirmed",
  [ORDER_STATUS.PREPARING]: "Preparing",
  [ORDER_STATUS.READY_FOR_PICKUP]: "Ready for Pickup",
  [ORDER_STATUS.AGENT_ASSIGNED]: "Agent Assigned",
  [ORDER_STATUS.AGENT_ACCEPTED]: "Agent Accepted",
  [ORDER_STATUS.PICKED_UP]: "Picked Up",
  [ORDER_STATUS.OUT_FOR_DELIVERY]: "Out for Delivery",
  [ORDER_STATUS.ARRIVED_AT_CUSTOMER]: "Arrived at Customer",
  [ORDER_STATUS.DELIVERED]: "Delivered",
  [ORDER_STATUS.CANCELLED]: "Cancelled",
  [ORDER_STATUS.REJECTED]: "Rejected",

});


export const RESTAURANT_ACTIVE_STATUSES = Object.freeze([
  ORDER_STATUS.PENDING,
  ORDER_STATUS.CONFIRMED,
  ORDER_STATUS.PREPARING,
  ORDER_STATUS.READY_FOR_PICKUP,
]);

export const DELIVERY_ACTIVE_STATUSES = Object.freeze([
  ORDER_STATUS.AGENT_ASSIGNED,
  ORDER_STATUS.AGENT_ACCEPTED,
  ORDER_STATUS.PICKED_UP,
  ORDER_STATUS.OUT_FOR_DELIVERY,
  ORDER_STATUS.ARRIVED_AT_CUSTOMER,
]);

export const CUSTOMER_TRACKABLE_STATUSES = Object.freeze([
  ORDER_STATUS.AGENT_ACCEPTED,
  ORDER_STATUS.PICKED_UP,
  ORDER_STATUS.OUT_FOR_DELIVERY,
  ORDER_STATUS.ARRIVED_AT_CUSTOMER,
  ORDER_STATUS.DELIVERED,
]);
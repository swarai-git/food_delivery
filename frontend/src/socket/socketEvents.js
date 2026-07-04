// src/socket/socketEvents.js
// Mirror of backend socketEvents.js — must stay in sync

export const SOCKET_EVENTS = {
  ORDER_NEW:              "order:new",
  ORDER_STATUS_UPDATED:   "order:status_updated",
  ORDER_CONFIRMED:        "order:confirmed",
  ORDER_REJECTED:         "order:rejected",
  ORDER_OUT_FOR_DELIVERY: "order:out_for_delivery",
  ORDER_DELIVERED:        "order:delivered",
  ORDER_CANCELLED:        "order:cancelled",
  RESTAURANT_STATUS_CHANGED: "restaurant:status_changed",
  JOIN_ORDER_ROOM:        "join:order",
  LEAVE_ORDER_ROOM:       "leave:order",
  CONNECTED:              "connected",
};
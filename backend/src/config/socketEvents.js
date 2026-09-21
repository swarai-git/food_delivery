export const SOCKET_EVENTS = {
  //Order lifecycle events 
  ORDER_NEW: "order:new",

  // Emitted when: restaurant owner updates order status
  ORDER_STATUS_UPDATED: "order:status_updated",

  // Emitted when: order is confirmed by restaurant
  ORDER_CONFIRMED: "order:confirmed",

  // Emitted when: order is rejected by restaurant
  ORDER_REJECTED: "order:rejected",

  // Emitted when: order is out for delivery
  ORDER_OUT_FOR_DELIVERY: "order:out_for_delivery",

  // Emitted when: order is delivered
  ORDER_DELIVERED: "order:delivered",

  // Emitted when: order is cancelled
  ORDER_CANCELLED: "order:cancelled",

  //Restaurant events 
  // Emitted when: owner toggles restaurant open/closed
  RESTAURANT_STATUS_CHANGED: "restaurant:status_changed",

  //Connection events (client → server)
  JOIN_ORDER_ROOM:  "join:order",
  LEAVE_ORDER_ROOM: "leave:order",

  // System events (server → client)
  CONNECTED: "connected",
  ERROR:     "error",
};
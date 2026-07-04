// ============================================================
// src/config/socketEvents.js — Event Name Constants
// ============================================================
// WHY: Magic strings scattered across backend and frontend
// cause silent bugs when one side spells an event differently.
// One file = one source of truth for every event name.
// Backend emits these, frontend listens for exactly these.
// ============================================================

export const SOCKET_EVENTS = {
  // ── Order lifecycle events ─────────────────────────────────
  // Emitted when: customer places a new order
  // Received by: restaurant owner (their dashboard), admin
  ORDER_NEW: "order:new",

  // Emitted when: restaurant owner updates order status
  // Received by: customer (order detail page), admin
  ORDER_STATUS_UPDATED: "order:status_updated",

  // Emitted when: order is confirmed by restaurant
  // Received by: customer personal room
  ORDER_CONFIRMED: "order:confirmed",

  // Emitted when: order is rejected by restaurant
  // Received by: customer personal room
  ORDER_REJECTED: "order:rejected",

  // Emitted when: order is out for delivery
  // Received by: customer personal room
  ORDER_OUT_FOR_DELIVERY: "order:out_for_delivery",

  // Emitted when: order is delivered
  // Received by: customer personal room, restaurant owner
  ORDER_DELIVERED: "order:delivered",

  // Emitted when: order is cancelled
  // Received by: restaurant owner, admin
  ORDER_CANCELLED: "order:cancelled",

  // ── Restaurant events ──────────────────────────────────────
  // Emitted when: owner toggles restaurant open/closed
  // Received by: admin
  RESTAURANT_STATUS_CHANGED: "restaurant:status_changed",

  // ── Connection events (client → server) ───────────────────
  JOIN_ORDER_ROOM:  "join:order",
  LEAVE_ORDER_ROOM: "leave:order",

  // ── System events (server → client) ───────────────────────
  CONNECTED: "connected",
  ERROR:     "error",
};
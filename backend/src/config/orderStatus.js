
export const ORDER_STATUS = Object.freeze({

  // Customer created order
  PENDING: "PENDING",

  // Restaurant accepted order
  CONFIRMED: "CONFIRMED",

  // Restaurant preparing food
  PREPARING: "PREPARING",

  // Food ready at restaurant
  READY_FOR_PICKUP: "READY_FOR_PICKUP",

  // Dispatch assigned rider
  AGENT_ASSIGNED: "AGENT_ASSIGNED",

  // Rider accepted delivery
  AGENT_ACCEPTED: "AGENT_ACCEPTED",

  // Rider collected food
  PICKED_UP: "PICKED_UP",

  // Rider travelling
  OUT_FOR_DELIVERY: "OUT_FOR_DELIVERY",

  // Rider reached customer
  ARRIVED_AT_CUSTOMER: "ARRIVED_AT_CUSTOMER",

  // Completed
  DELIVERED: "DELIVERED",

  // Cancelled
  CANCELLED: "CANCELLED",

  // Rejected
  REJECTED: "REJECTED",

});
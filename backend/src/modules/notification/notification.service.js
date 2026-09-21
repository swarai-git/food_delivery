

import {
  emitNewOrder,
  emitOrderStatusUpdate,
} from "../../utils/socketEmitter.js";

export const notifyNewOrder = (order) => {
  emitNewOrder(order);
};

export const notifyOrderStatus = (order) => {
  emitOrderStatusUpdate(order);
};
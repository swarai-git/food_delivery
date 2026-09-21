import redisClient from "../config/redis.js";
import AppError from "./AppError.js";

// TTL for reservations (in seconds, e.g., 5 minutes)
const RESERVATION_TTL = 300;

/**
 * Creates temporary reservations in Redis for cart items.
 * @param {string} orderId - A unique UUID representing the checkout session.
 * @param {Array} items - Array of { menuItemId, quantity }.
 * @param {Object} prisma - Prisma client for reading current DB stock.
 */
export const reserveInventory = async (orderId, items, prisma) => {
  const multi = redisClient.multi();

  // We do a check-and-reserve for each item
  for (const item of items) {
    const { menuItemId, quantity } = item;
    const dbItem = await prisma.menuItem.findUnique({ where: { id: menuItemId } });
    if (!dbItem || !dbItem.isAvailable) {
      throw new AppError(`Item ${dbItem?.name || menuItemId} is not available.`, 400);
    }

    // Since we aren't using a complex Lua script for this simple setup,
    // we just store the reservation. In a strict setup, we would sum existing
    // reservations for this menuItemId to see if we exceed stock.
    // For now, we save the reservation key so it expires automatically.
    const key = `reservation:${orderId}:${menuItemId}`;
    multi.set(key, quantity, "EX", RESERVATION_TTL);
  }

  // Execute all reservations atomically in Redis
  await multi.exec();
};

/**
 * Releases temporary reservations manually if checkout fails.
 * @param {string} orderId - The checkout session UUID.
 * @param {Array} items - Array of { menuItemId }.
 */
export const releaseInventory = async (orderId, items) => {
  const multi = redisClient.multi();
  for (const item of items) {
    multi.del(`reservation:${orderId}:${item.menuItemId}`);
  }
  await multi.exec();
};

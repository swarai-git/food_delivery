// ============================================================
// src/modules/users/user.service.js
// ============================================================
// Handles all user self-service operations:
//   - View & update profile
//   - Address CRUD (with default address management)
//   - Change password (requires current password verification)
//   - Deactivate own account (soft delete)
//
// DESIGN NOTES:
// - "Default address" logic: when a new address is set as default,
//   all other addresses for that user are unset atomically in a
//   transaction. No two addresses can be default simultaneously.
// - Deactivation is soft (isActive: false). The user record stays
//   in DB so order history and reviews remain intact. The
//   authenticate middleware will reject login attempts.
// - Password change invalidates the refresh token (force re-login
//   on all devices) — important security behavior.
// ============================================================

import bcrypt from "bcryptjs";
import prisma from "../../config/database.js";
import AppError from "../../utils/AppError.js";

// ─────────────────────────────────────────────────────────────
// PROFILE
// ─────────────────────────────────────────────────────────────

export const getProfile = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
      addresses: {
        orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
      },
      _count: {
        select: { orders: true },
      },
    },
  });

  if (!user) throw new AppError("User not found.", 404);

  return user;
};

export const updateProfile = async (userId, { name, phone }) => {
  // Check phone uniqueness if being updated
  if (phone) {
    const existing = await prisma.user.findFirst({
      where: { phone, NOT: { id: userId } },
      select: { id: true },
    });
    if (existing) throw new AppError("This phone number is already in use.", 409);
  }

  return prisma.user.update({
    where: { id: userId },
    data: {
      ...(name && { name }),
      ...(phone && { phone }),
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      updatedAt: true,
    },
  });
};

// ─────────────────────────────────────────────────────────────
// PASSWORD
// ─────────────────────────────────────────────────────────────

export const changePassword = async (userId, { currentPassword, newPassword }) => {
  // Fetch passwordHash for verification
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, passwordHash: true },
  });

  if (!user) throw new AppError("User not found.", 404);

  const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isMatch) throw new AppError("Current password is incorrect.", 400);

  const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 10;
  const newHash = await bcrypt.hash(newPassword, saltRounds);

  // Update password AND clear refresh token
  // WHY: Forces re-login on all devices after password change.
  // Any stolen refresh tokens are immediately invalidated.
  await prisma.user.update({
    where: { id: userId },
    data: {
      passwordHash: newHash,
      refreshToken: null,
    },
  });
};

// ─────────────────────────────────────────────────────────────
// DEACTIVATE ACCOUNT
// ─────────────────────────────────────────────────────────────

export const deactivateAccount = async (userId, password) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, passwordHash: true },
  });

  if (!user) throw new AppError("User not found.", 404);

  // Require password confirmation before deactivation
  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) throw new AppError("Password is incorrect.", 400);

  // Soft delete: mark inactive + revoke session
  await prisma.user.update({
    where: { id: userId },
    data: {
      isActive: false,
      refreshToken: null,
    },
  });
};

// ─────────────────────────────────────────────────────────────
// ADDRESSES
// ─────────────────────────────────────────────────────────────

export const getAddresses = async (userId) => {
  return prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
  });
};

export const addAddress = async (userId, data) => {
  // If this is the first address, make it default automatically
  const count = await prisma.address.count({ where: { userId } });
  const shouldBeDefault = data.isDefault || count === 0;

  return prisma.$transaction(async (tx) => {
    // Unset other defaults if this one is default
    if (shouldBeDefault) {
      await tx.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    return tx.address.create({
      data: {
        ...data,
        userId,
        isDefault: shouldBeDefault,
      },
    });
  });
};

export const updateAddress = async (addressId, userId, data) => {
  // Verify ownership
  const address = await prisma.address.findFirst({
    where: { id: addressId, userId },
  });

  if (!address) throw new AppError("Address not found.", 404);

  return prisma.$transaction(async (tx) => {
    // If setting this address as default, unset all others first
    if (data.isDefault === true) {
      await tx.address.updateMany({
        where: { userId, isDefault: true, NOT: { id: addressId } },
        data: { isDefault: false },
      });
    }

    return tx.address.update({
      where: { id: addressId },
      data,
    });
  });
};

export const deleteAddress = async (addressId, userId) => {
  const address = await prisma.address.findFirst({
    where: { id: addressId, userId },
  });

  if (!address) throw new AppError("Address not found.", 404);

  await prisma.address.delete({ where: { id: addressId } });

  // If deleted address was default, promote the next oldest to default
  if (address.isDefault) {
    const next = await prisma.address.findFirst({
      where: { userId },
      orderBy: { createdAt: "asc" },
    });

    if (next) {
      await prisma.address.update({
        where: { id: next.id },
        data: { isDefault: true },
      });
    }
  }
};

export const setDefaultAddress = async (addressId, userId) => {
  const address = await prisma.address.findFirst({
    where: { id: addressId, userId },
  });

  if (!address) throw new AppError("Address not found.", 404);

  return prisma.$transaction(async (tx) => {
    await tx.address.updateMany({
      where: { userId, isDefault: true },
      data: { isDefault: false },
    });

    return tx.address.update({
      where: { id: addressId },
      data: { isDefault: true },
    });
  });
};
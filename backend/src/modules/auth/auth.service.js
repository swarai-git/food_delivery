// ============================================================
// src/modules/auth/auth.service.js — Auth Business Logic
// ============================================================
// WHY SERVICE LAYER: Controllers handle HTTP (req, res).
// Services handle business logic. This separation means:
// 1. Business logic is testable without an HTTP server
// 2. Logic can be reused across different controllers
// 3. Controllers stay thin and readable
//
// RULE: Service functions know nothing about req/res.
//       They receive plain data, return plain data, throw AppErrors.
// ============================================================

import bcrypt from "bcryptjs";
import prisma from "../../config/database.js";
import AppError from "../../utils/AppError.js";
import {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
  verifyRefreshToken,
} from "../../utils/jwt.js";

// ─────────────────────────────────────────────────────────────
// REGISTER
// ─────────────────────────────────────────────────────────────

export const registerUser = async ({ name, email, password, phone, role }) => {
  // 1. Check if email already exists
  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existingUser) {
    throw new AppError("An account with this email already exists.", 409);
  }

  // 2. Hash password — NEVER store plain text
  const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 10;
  const passwordHash = await bcrypt.hash(password, saltRounds);

  // 3. Create user
  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      phone,
      role: role || "CUSTOMER",
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      createdAt: true,
    },
  });

  // 4. Generate tokens
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  // 5. Store hashed refresh token in DB for revocation
  await prisma.user.update({
    where: { id: user.id },
    data: { refreshToken: hashToken(refreshToken) },
  });

  return { user, accessToken, refreshToken };
};

// ─────────────────────────────────────────────────────────────
// LOGIN
// ─────────────────────────────────────────────────────────────

export const loginUser = async ({ email, password }) => {
  // 1. Find user (include passwordHash for comparison)
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      passwordHash: true,
      isActive: true,
    },
  });

  // WHY SAME ERROR: Don't reveal whether the email exists.
  // "Wrong email or password" is more secure than "Email not found".
  if (!user) {
    throw new AppError("Invalid email or password.", 401);
  }

  if (!user.isActive) {
    throw new AppError("Your account has been deactivated. Contact support.", 401);
  }

  // 2. Compare password with stored hash
  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

  if (!isPasswordValid) {
    throw new AppError("Invalid email or password.", 401);
  }

  // 3. Generate new token pair
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  // 4. Update stored refresh token (rotate on every login)
  await prisma.user.update({
    where: { id: user.id },
    data: { refreshToken: hashToken(refreshToken) },
  });

  // 5. Return without passwordHash
  const { passwordHash: _, ...safeUser } = user;

  return { user: safeUser, accessToken, refreshToken };
};

// ─────────────────────────────────────────────────────────────
// REFRESH TOKEN
// ─────────────────────────────────────────────────────────────

export const refreshAccessToken = async (incomingRefreshToken) => {
  if (!incomingRefreshToken) {
    throw new AppError("Refresh token not provided.", 401);
  }

  // 1. Verify token signature
  const decoded = verifyRefreshToken(incomingRefreshToken);

  // 2. Find user and check stored hash matches
  const user = await prisma.user.findUnique({
    where: { id: decoded.userId },
    select: {
      id: true,
      email: true,
      role: true,
      refreshToken: true,
      isActive: true,
    },
  });

  if (!user || !user.refreshToken) {
    throw new AppError("Invalid refresh token.", 401);
  }

  const hashedIncoming = hashToken(incomingRefreshToken);

  if (hashedIncoming !== user.refreshToken) {
    // Token reuse detected — someone is using an old token
    // Security: invalidate all sessions
    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: null },
    });
    throw new AppError("Refresh token reuse detected. Please log in again.", 401);
  }

  // 3. Issue new token pair (rotation)
  const newAccessToken = generateAccessToken(user);
  const newRefreshToken = generateRefreshToken(user);

  await prisma.user.update({
    where: { id: user.id },
    data: { refreshToken: hashToken(newRefreshToken) },
  });

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

// ─────────────────────────────────────────────────────────────
// LOGOUT
// ─────────────────────────────────────────────────────────────

export const logoutUser = async (userId) => {
  // Invalidate refresh token in DB — access token expires naturally
  await prisma.user.update({
    where: { id: userId },
    data: { refreshToken: null },
  });
};
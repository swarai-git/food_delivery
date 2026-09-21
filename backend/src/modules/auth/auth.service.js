

import bcrypt from "bcryptjs";
import crypto from "crypto";
import prisma from "../../config/database.js";
import AppError from "../../utils/AppError.js";
import { sendVerificationEmail } from "../../services/email.service.js";
import {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
  verifyRefreshToken,
} from "../../utils/jwt.js";


export const registerUser = async ({ name, email, password, phone, role }) => {
 
  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existingUser) {
    throw new AppError("An account with this email already exists.", 409);
  }

  if (phone) {
    const existingPhone = await prisma.user.findUnique({
      where: { phone },
      select: { id: true },
    });

    if (existingPhone) {
      throw new AppError("An account with this phone number already exists.", 409);
    }
  }


  const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 10;
  const passwordHash = await bcrypt.hash(password, saltRounds);

  const rawVerificationToken = crypto.randomBytes(32).toString("hex");
  const verificationExpires = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      phone: phone || undefined,
      role: role || "CUSTOMER",
      isEmailVerified: false,
      verificationToken: hashToken(rawVerificationToken),
      verificationExpires,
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

  // Send verification email (don't wait for it to finish, let it run in background to avoid blocking response)
  sendVerificationEmail(email, rawVerificationToken).catch(err => {
    console.error("Failed to send verification email during registration:", err);
  });

  return { 
    user, 
    message: "Registration successful. Please check your email to verify your account." 
  };
};

export const loginUser = async ({ email, password }) => {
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
      isEmailVerified: true,
    },
  });

  if (!user) {
    throw new AppError("Invalid email or password.", 401);
  }

  if (!user.isActive) {
    throw new AppError("Your account has been deactivated. Contact support.", 401);
  }

  if (!user.isEmailVerified) {
    throw new AppError("EMAIL_NOT_VERIFIED", 403);
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

  if (!isPasswordValid) {
    throw new AppError("Invalid email or password.", 401);
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  await prisma.user.update({
    where: { id: user.id },
    data: { refreshToken: hashToken(refreshToken) },
  });

  const { passwordHash: _, ...safeUser } = user;

  return { user: safeUser, accessToken, refreshToken };
};

export const refreshAccessToken = async (incomingRefreshToken) => {
  if (!incomingRefreshToken) {
    throw new AppError("Refresh token not provided.", 401);
  }

  const decoded = verifyRefreshToken(incomingRefreshToken);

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
  
    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: null },
    });
    throw new AppError("Refresh token reuse detected. Please log in again.", 401);
  }


  const newAccessToken = generateAccessToken(user);
  const newRefreshToken = generateRefreshToken(user);

  await prisma.user.update({
    where: { id: user.id },
    data: { refreshToken: hashToken(newRefreshToken) },
  });

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

export const logoutUser = async (userId) => {
  await prisma.user.update({
    where: { id: userId },
    data: { refreshToken: null },
  });
};

export const verifyEmail = async (token) => {
  if (!token) {
    throw new AppError("Verification token is missing.", 400);
  }

  const hashedToken = hashToken(token);

  const user = await prisma.user.findFirst({
    where: {
      verificationToken: hashedToken,
    },
  });

  if (!user) {
    throw new AppError("Invalid or expired verification token.", 400);
  }

  if (user.verificationExpires && user.verificationExpires < new Date()) {
    throw new AppError("Verification token has expired. Please request a new one.", 400);
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      isEmailVerified: true,
      verificationToken: null,
      verificationExpires: null,
    },
  });

  return { message: "Email verified successfully." };
};

export const resendVerificationEmail = async (email) => {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new AppError("User not found.", 404);
  }

  if (user.isEmailVerified) {
    throw new AppError("Email is already verified.", 400);
  }

  const rawVerificationToken = crypto.randomBytes(32).toString("hex");
  const verificationExpires = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

  await prisma.user.update({
    where: { id: user.id },
    data: {
      verificationToken: hashToken(rawVerificationToken),
      verificationExpires,
    },
  });

  sendVerificationEmail(user.email, rawVerificationToken).catch(err => {
    console.error("Failed to resend verification email:", err);
  });

  return { message: "Verification email sent successfully." };
};
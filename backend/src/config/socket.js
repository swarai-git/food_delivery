// ============================================================
// src/config/socket.js — Socket.IO Server Setup
// ============================================================
// WHY SEPARATE FILE: Keeps socket logic isolated from HTTP
// logic. The server.js file creates the HTTP server, this file
// attaches Socket.IO to it and exports the io instance so any
// service can emit events without circular imports.
//
// ARCHITECTURE:
//   HTTP Server (Express)
//        ↓
//   Socket.IO attaches to same port
//        ↓
//   Client connects with JWT token
//        ↓
//   Server authenticates → joins rooms
//        ↓
//   Services emit events to rooms
//        ↓
//   Client receives real-time updates
//
// ROOMS DESIGN:
//   user:{userId}          → personal notifications (order updates)
//   restaurant:{id}        → owner sees new orders for their restaurant
//   order:{orderId}        → live tracking for a specific order
//   admin                  → admin sees platform-wide events
// ============================================================

import { Server } from "socket.io";
import { verifyAccessToken } from "../utils/jwt.js";
import prisma from "./database.js";

let io = null;

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || "http://localhost:5173",
      methods: ["GET", "POST"],
      credentials: true,
    },
    // Ping timeout/interval for connection health
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  // ── Authentication Middleware ──────────────────────────────
  // WHY: Every socket connection must be authenticated.
  // The client sends the access token in the handshake auth.
  // We verify it here before allowing any events.
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error("Authentication token required."));
      }

      const decoded = verifyAccessToken(token);

      // Verify user still exists and is active
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: { id: true, name: true, role: true, isActive: true },
      });

      if (!user || !user.isActive) {
        return next(new Error("User not found or inactive."));
      }

      // Attach user to socket for use in event handlers
      socket.user = user;
      next();
    } catch (err) {
      next(new Error("Invalid or expired token."));
    }
  });

  // ── Connection Handler ─────────────────────────────────────
  io.on("connection", async (socket) => {
    const { id: userId, role, name } = socket.user;

    console.log(`🔌 Socket connected: ${name} (${role}) [${socket.id}]`);

    // ── Auto-join rooms based on role ──────────────────────
    // Every user joins their personal room
    socket.join(`user:${userId}`);

    // Admin joins the admin broadcast room
    if (role === "ADMIN") {
      socket.join("admin");
    }

    // Restaurant owners join rooms for each of their restaurants
    if (role === "RESTAURANT_OWNER") {
      const restaurants = await prisma.restaurant.findMany({
        where: { ownerId: userId },
        select: { id: true },
      });
      restaurants.forEach((r) => {
        socket.join(`restaurant:${r.id}`);
      });
    }

    // ── Client joins a specific order room (for live tracking)
    socket.on("join:order", (orderId) => {
      socket.join(`order:${orderId}`);
      console.log(`📦 ${name} joined order room: ${orderId}`);
    });

    socket.on("leave:order", (orderId) => {
      socket.leave(`order:${orderId}`);
    });

    // ── Disconnect ─────────────────────────────────────────
    socket.on("disconnect", (reason) => {
      console.log(`🔌 Socket disconnected: ${name} — ${reason}`);
    });

    // Confirm connection to client
    socket.emit("connected", {
      message: `Welcome ${name}!`,
      userId,
      role,
    });
  });

  console.log("✅ Socket.IO server initialized");
  return io;
};

// ── Get io instance (used by services to emit events) ────────
export const getIO = () => {
  if (!io) {
    throw new Error("Socket.IO not initialized. Call initSocket first.");
  }
  return io;
};

export default { initSocket, getIO };
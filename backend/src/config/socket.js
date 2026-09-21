

import { Server } from "socket.io";
import { verifyAccessToken } from "../utils/jwt.js";
import prisma from "./database.js";
import { initTrackingSocket } from "../sockets/tracking.socket.js"; // ← NEW

let io = null;

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin:      process.env.FRONTEND_URL || "http://localhost:5173",
      methods:     ["GET", "POST"],
      credentials: true,
    },
    pingTimeout:  60000,
    pingInterval: 25000,
  });

  //Authentication Middleware 
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error("Authentication token required."));
      }

      const decoded = verifyAccessToken(token);

      const user = await prisma.user.findUnique({
        where:  { id: decoded.userId },
        select: { id: true, name: true, role: true, isActive: true },
      });

      if (!user || !user.isActive) {
        return next(new Error("User not found or inactive."));
      }

      socket.user = user;
      next();
    } catch (err) {
      next(new Error("Invalid or expired token."));
    }
  });

  //Connection Handler 
  io.on("connection", async (socket) => {
    const { id: userId, role, name } = socket.user;

    console.log(`Socket connected: ${name} (${role}) [${socket.id}]`);

    // Auto-join personal room
    socket.join(`user:${userId}`);

    // Admin room
    if (role === "ADMIN") {
      socket.join("admin");
    }

    // Restaurant owner rooms
    if (role === "RESTAURANT_OWNER") {
      const restaurants = await prisma.restaurant.findMany({
        where:  { ownerId: userId },
        select: { id: true },
      });
      restaurants.forEach((r) => socket.join(`restaurant:${r.id}`));
    }

    // Order room join (used by both tracking + order status)
    socket.on("join:order", (orderId) => {
      socket.join(`order:${orderId}`);
      console.log(`${name} joined order room: ${orderId}`);
    });

    socket.on("leave:order", (orderId) => {
      socket.leave(`order:${orderId}`);
    });

    socket.on("disconnect", (reason) => {
      console.log(`Socket disconnected: ${name} — ${reason}`);
    });

    socket.emit("connected", { message: `Welcome ${name}!`, userId, role });
  });

  // Initialize delivery tracking socket 
  // Registers all tracking-specific events on top of the
  // existing connection handler above.
  initTrackingSocket(io); 
  console.log(" Socket.IO server initialized");
  return io;
};

export const getIO = () => {
  if (!io) throw new Error("Socket.IO not initialized.");
  return io;
};

export default { initSocket, getIO };

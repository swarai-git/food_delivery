// ============================================================
// src/server.js — HTTP Server Entry Point
// ============================================================

import "dotenv/config";
import { createServer } from "http";
import app from "./app.js";
import prisma from "./config/database.js";
import { initSocket } from "./config/socket.js";

const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || "development";

// ─── Create HTTP server from Express app ─────────────────────
// WHY: Socket.IO needs a raw Node HTTP server, not Express directly.
// We wrap Express in http.createServer() so both share the same port.
const httpServer = createServer(app);

// ─── Attach Socket.IO to HTTP server ─────────────────────────
const io = initSocket(httpServer);

// ─── Start Server ────────────────────────────────────────────
httpServer.listen(PORT, async () => {
  try {
    await prisma.$connect();
    console.log("✅ Database connected successfully");
  } catch (error) {
    console.error("❌ Database connection failed:", error.message);
    process.exit(1);
  }

  console.log(`
🚀 Server running in ${NODE_ENV} mode
📡 Listening on port ${PORT}
🔗 API URL:    http://localhost:${PORT}/api/v1
❤️  Health:    http://localhost:${PORT}/api/v1/health
🔌 Socket.IO: ws://localhost:${PORT}
  `);
});

// ─── Graceful Shutdown ───────────────────────────────────────
const shutdown = async (signal) => {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  httpServer.close(async () => {
    console.log("HTTP server closed.");
    await prisma.$disconnect();
    console.log("Database connections closed.");
    process.exit(0);
  });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT",  () => shutdown("SIGINT"));

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled Promise Rejection:", reason);
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
  shutdown("uncaughtException");
});
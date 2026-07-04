// ============================================================
// src/config/database.js — Prisma Client Singleton
// ============================================================
// WHY SINGLETON: In Node.js, every time you call `new PrismaClient()`
// it creates a new connection pool. In development with nodemon,
// hot reloads would keep creating pools until you hit DB limits.
// The global pattern prevents this — one client for the entire app.
// ============================================================

import { PrismaClient } from "@prisma/client";

// Attach to Node global to survive hot reloads in development
const globalForPrisma = globalThis;

const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === "development"
    ? ["query", "error", "warn"]  // Full logging in dev
    : ["error"],                   // Errors only in production
});

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;
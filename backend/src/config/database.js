
// Prisma Client Singleton
import { PrismaClient } from "@prisma/client";


const globalForPrisma = globalThis;

const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === "development"
    ? ["query", "error", "warn"]  // Full logging in devlopment
    : ["error"],                   // Errors only in production
});

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;
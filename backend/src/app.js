// ============================================================
// src/app.js — Express Application Configuration
// ============================================================
// WHY SEPARATE FROM server.js:
// app.js = pure Express setup (middleware, routes)
// server.js = actual HTTP server start (listen on port)
// This separation allows testing app.js without starting a server.
// ============================================================

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";

import apiRouter from "./routes/index.js";
import errorHandler from "./middleware/errorHandler.js";
import notFound from "./middleware/notFound.js";

const app = express();

// ─── Security Middleware ─────────────────────────────────────
// helmet: sets ~15 security-related HTTP headers automatically
// (X-Frame-Options, X-XSS-Protection, etc.)
app.use(helmet());

// cors: restricts which origins can call this API
// In production, restrict to your actual frontend domain
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true, // Allow cookies (for refresh token HttpOnly cookie)
  methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
}));

// ─── Rate Limiting ───────────────────────────────────────────
// Protects against brute force and DDoS
// Phase 2: Replace with Redis-based limiter for multi-instance support
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

app.use("/api/", limiter);

// Stricter limit for auth endpoints (prevent brute force login)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10, // Only 10 login/register attempts per 15 minutes
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again later.",
  },
});

// ─── Request Parsing ─────────────────────────────────────────
app.use(express.json({ limit: "10kb" })); // Reject large payloads
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser()); // Parse cookies (for refresh token)

// ─── Logging ─────────────────────────────────────────────────
// morgan: logs HTTP requests — 'dev' format in dev, 'combined' in prod
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
} else {
  app.use(morgan("combined"));
}

// ─── Routes ──────────────────────────────────────────────────
// Apply stricter rate limit specifically to auth routes
app.use("/api/v1/auth", authLimiter);

// Mount all API routes under /api/v1
app.use("/api/v1", apiRouter);

// ─── Error Handling (must be LAST) ───────────────────────────
// WHY LAST: Express identifies error handlers by their 4-parameter
// signature (err, req, res, next). They must come after all routes.
app.use(notFound);     // 404 for unmatched routes
app.use(errorHandler); // Global error handler

export default app;
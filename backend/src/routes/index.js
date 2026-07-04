// ============================================================
// src/routes/index.js — Central API Router
// ============================================================
// WHY THIS EXISTS: app.js stays clean. Adding a new module
// only requires one line here. Routes are versioned (/api/v1/)
// so future breaking changes can ship as /api/v2/ without
// breaking existing clients.
// ============================================================

import { Router } from "express";
import authRoutes from "../modules/auth/auth.routes.js";
import userRoutes from "../modules/users/user.routes.js";
import restaurantRoutes from "../modules/restaurants/restaurant.routes.js";
import menuRoutes from "../modules/menus/menu.routes.js";
import cartRoutes from "../modules/cart/cart.routes.js";
import orderRoutes from "../modules/orders/order.routes.js";
import paymentRoutes from "../modules/payments/payment.routes.js";
import adminRoutes from "../modules/admin/admin.routes.js";

const router = Router();

router.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "API is healthy",
    timestamp: new Date().toISOString(),
    version: "v1",
    environment: process.env.NODE_ENV,
  });
});

router.use("/auth",        authRoutes);
router.use("/users",       userRoutes);
router.use("/restaurants", restaurantRoutes);
router.use("/restaurants/:restaurantId/menu", menuRoutes);
router.use("/cart",        cartRoutes);
router.use("/orders",      orderRoutes);
router.use("/payments",    paymentRoutes);
router.use("/admin",       adminRoutes);

export default router;
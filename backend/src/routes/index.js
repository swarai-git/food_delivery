import { Router } from "express";
import authRoutes       from "../modules/auth/auth.routes.js";
import userRoutes       from "../modules/users/user.routes.js";
import restaurantRoutes from "../modules/restaurants/restaurant.routes.js";
import menuRoutes       from "../modules/menus/menu.routes.js";
import cartRoutes       from "../modules/cart/cart.routes.js";
import orderRoutes      from "../modules/orders/order.routes.js";
import adminRoutes      from "../modules/admin/admin.routes.js";
import paymentRoutes    from "../modules/payments/payment.routes.js";
import deliveryRoutes   from "../modules/delivery/delivery.routes.js";
import notificationRoutes from "../modules/notifications/notification.routes.js";
import recommendationRoutes from "../modules/recommendations/recommendations.routes.js";

const router = Router({ mergeParams: true });

router.get("/health", (_req, res) => {
  res.json({
    success:     true,
    message:     "API is healthy",
    timestamp:   new Date().toISOString(),
    version:     "v1",
    environment: process.env.NODE_ENV,
  });
});

router.use("/auth",                           authRoutes);
router.use("/users",                          userRoutes);
router.use("/restaurants",                    restaurantRoutes);
router.use("/restaurants/:restaurantId/menu", menuRoutes);
router.use("/cart",                           cartRoutes);
router.use("/orders",                         orderRoutes);
router.use("/admin",                          adminRoutes);
router.use("/payments",                       paymentRoutes);
router.use("/delivery",                       deliveryRoutes);
router.use("/notifications",                  notificationRoutes);
router.use("/recommendations",                recommendationRoutes);

export default router;

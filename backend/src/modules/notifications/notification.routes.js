import { Router } from "express";
import { authenticate } from "../../middleware/auth.js";
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  internalSocketEmit
} from "./notification.controller.js";

const router = Router();

router.post("/internal/socket-emit", internalSocketEmit);

// Protect all following routes with JWT
router.use(authenticate);

router.get("/", getNotifications);
router.patch("/read-all", markAllAsRead);
router.patch("/:id/read", markAsRead);

export default router;

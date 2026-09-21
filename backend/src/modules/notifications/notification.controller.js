import prisma from "../../config/database.js";
import { getIO } from "../../config/socket.js";
import AppError from "../../utils/AppError.js";

export const getNotifications = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20 } = req.query;

    const skip = (Number(page) - 1) * Number(limit);

    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      skip,
      take: Number(limit),
    });

    const unreadCount = await prisma.notification.count({
      where: { userId, isRead: false },
    });

    res.status(200).json({
      status: "success",
      data: {
        notifications,
        unreadCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Mark a specific notification as read
export const markAsRead = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const notificationId = req.params.id;

    // Verify ownership
    const notification = await prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification || notification.userId !== userId) {
      throw new AppError("Notification not found or unauthorized", 404);
    }

    const updated = await prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true },
    });

    res.status(200).json({
      status: "success",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// Mark all user's notifications as read
export const markAllAsRead = async (req, res, next) => {
  try {
    const userId = req.user.id;

    await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });

    res.status(200).json({
      status: "success",
      message: "All notifications marked as read",
    });
  } catch (error) {
    next(error);
  }
};

// Internal bridge for standalone worker to trigger socket events
export const internalSocketEmit = async (req, res, next) => {
  try {
    const { secret, room, event, payload } = req.body;

    if (!secret || secret !== process.env.WORKER_INTERNAL_SECRET) {
      throw new AppError("Unauthorized internal request", 401);
    }

    if (!room || !event) {
      throw new AppError("Missing room or event", 400);
    }

    const io = getIO();
    io.to(room).emit(event, payload);

    res.status(200).json({
      status: "success",
      message: "Event emitted successfully",
    });
  } catch (error) {
    next(error);
  }
};

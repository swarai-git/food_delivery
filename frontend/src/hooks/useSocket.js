// src/hooks/useSocket.js
// ============================================================
// This hook manages the entire socket lifecycle:
// - Connects when user logs in (accessToken becomes available)
// - Disconnects when user logs out (accessToken cleared)
// - Reconnects with new token after token refresh
//
// Used ONCE at the app level in App.jsx via SocketInitializer.
// Individual components use useOrderSocket / useOwnerSocket
// for specific event subscriptions.
// ============================================================

import { useEffect, useRef } from "react";
import { connectSocket, disconnectSocket, getSocket } from "../socket/socketClient";
import { SOCKET_EVENTS } from "../socket/socketEvents";
import useAuthStore from "../store/authStore";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

// ── App-level socket initializer ─────────────────────────────
// Connects/disconnects socket based on auth state
export const useSocketInitializer = () => {
  const { isAuthenticated, accessToken } = useAuthStore();
  const queryClient = useQueryClient();
  const prevTokenRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated || !accessToken) {
      disconnectSocket();
      prevTokenRef.current = null;
      return;
    }

    // Only reconnect if token actually changed
    if (prevTokenRef.current === accessToken) return;
    prevTokenRef.current = accessToken;

    const socket = connectSocket(accessToken);

    // ── Global notification listeners ──────────────────────
    // These fire for all authenticated users

    // Order status update — invalidate React Query cache so
    // order pages refresh automatically
    socket.on(SOCKET_EVENTS.ORDER_STATUS_UPDATED, (data) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["order", data.orderId] });
    });

    // Toast for status-specific events
    socket.on(SOCKET_EVENTS.ORDER_CONFIRMED, (data) => {
      toast.success("🎉 Your order has been confirmed!", { duration: 5000 });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    });

    socket.on(SOCKET_EVENTS.ORDER_REJECTED, (data) => {
      toast.error("❌ Your order was rejected by the restaurant.", { duration: 6000 });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    });

    socket.on(SOCKET_EVENTS.ORDER_OUT_FOR_DELIVERY, (data) => {
      toast.success("🛵 Your order is out for delivery!", { duration: 5000 });
    });

    socket.on(SOCKET_EVENTS.ORDER_DELIVERED, (data) => {
      toast.success("✅ Your order has been delivered. Enjoy!", { duration: 6000 });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    });

    socket.on(SOCKET_EVENTS.ORDER_CANCELLED, (data) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    });

    return () => {
      // Cleanup listeners on re-render (token change)
      socket.off(SOCKET_EVENTS.ORDER_STATUS_UPDATED);
      socket.off(SOCKET_EVENTS.ORDER_CONFIRMED);
      socket.off(SOCKET_EVENTS.ORDER_REJECTED);
      socket.off(SOCKET_EVENTS.ORDER_OUT_FOR_DELIVERY);
      socket.off(SOCKET_EVENTS.ORDER_DELIVERED);
      socket.off(SOCKET_EVENTS.ORDER_CANCELLED);
    };
  }, [isAuthenticated, accessToken, queryClient]);
};

// ── Order tracking hook ───────────────────────────────────────
// Used on OrderDetailPage to join specific order room
// and get live status updates for that order
export const useOrderSocket = (orderId, onStatusUpdate) => {
  useEffect(() => {
    if (!orderId) return;

    const socket = getSocket();
    if (!socket) return;

    // Join the order-specific room
    socket.emit(SOCKET_EVENTS.JOIN_ORDER_ROOM, orderId);

    // Listen for status updates on this specific order
    const handler = (data) => {
      if (data.orderId === orderId && onStatusUpdate) {
        onStatusUpdate(data);
      }
    };

    socket.on(SOCKET_EVENTS.ORDER_STATUS_UPDATED, handler);

    return () => {
      socket.emit(SOCKET_EVENTS.LEAVE_ORDER_ROOM, orderId);
      socket.off(SOCKET_EVENTS.ORDER_STATUS_UPDATED, handler);
    };
  }, [orderId, onStatusUpdate]);
};

// ── Owner dashboard hook ──────────────────────────────────────
// Used on OwnerDashboard to get new order notifications
export const useOwnerSocket = (onNewOrder) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handler = (data) => {
      // Refresh orders list
      queryClient.invalidateQueries({ queryKey: ["restaurantOrders"] });

      // Play notification + toast
      toast.success(
        `🔔 New order from ${data.customerName}! ₹${data.totalAmount}`,
        { duration: 8000, icon: "🍽️" }
      );

      if (onNewOrder) onNewOrder(data);
    };

    socket.on(SOCKET_EVENTS.ORDER_NEW, handler);

    return () => {
      socket.off(SOCKET_EVENTS.ORDER_NEW, handler);
    };
  }, [queryClient, onNewOrder]);
};

// ── Admin socket hook ─────────────────────────────────────────
// Used on AdminDashboard for platform-wide events
export const useAdminSocket = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleNewOrder = () => {
      queryClient.invalidateQueries({ queryKey: ["adminStats"] });
      queryClient.invalidateQueries({ queryKey: ["adminOrders"] });
    };

    const handleRestaurantStatus = (data) => {
      queryClient.invalidateQueries({ queryKey: ["adminRestaurants"] });
      toast(`🏪 ${data.name} is now ${data.isOpen ? "open" : "closed"}`, {
        icon: data.isOpen ? "🟢" : "🔴",
      });
    };

    socket.on(SOCKET_EVENTS.ORDER_NEW, handleNewOrder);
    socket.on(SOCKET_EVENTS.RESTAURANT_STATUS_CHANGED, handleRestaurantStatus);

    return () => {
      socket.off(SOCKET_EVENTS.ORDER_NEW, handleNewOrder);
      socket.off(SOCKET_EVENTS.RESTAURANT_STATUS_CHANGED, handleRestaurantStatus);
    };
  }, [queryClient]);
};
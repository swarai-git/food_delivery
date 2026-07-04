// src/socket/socketClient.js
// ============================================================
// WHY SINGLETON: We want ONE socket connection for the entire
// app — not a new one per component. This module creates the
// socket lazily (only when connect() is called) and exports
// the same instance everywhere.
//
// TOKEN HANDLING: The socket must authenticate with the
// access token. We pass it in the handshake auth object.
// When the token is refreshed, we disconnect and reconnect
// with the new token.
// ============================================================

import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_API_BASE_URL?.replace("/api/v1", "") || "http://localhost:5000";

let socket = null;

export const connectSocket = (accessToken) => {
  // Disconnect existing socket if any
  if (socket?.connected) {
    socket.disconnect();
  }

  socket = io(SOCKET_URL, {
    auth: { token: accessToken },
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 2000,
  });

  socket.on("connect", () => {
    console.log("🔌 Socket connected:", socket.id);
  });

  socket.on("connect_error", (err) => {
    console.warn("Socket connection error:", err.message);
  });

  socket.on("disconnect", (reason) => {
    console.log("🔌 Socket disconnected:", reason);
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = () => socket;

export default { connectSocket, disconnectSocket, getSocket };
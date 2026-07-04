// src/components/layout/SocketInitializer.jsx
// ============================================================
// Mounts the socket connection at the app level.
// Runs the useSocketInitializer hook which:
//   - Connects when accessToken is available
//   - Disconnects when user logs out
//   - Re-connects when token refreshes
// ============================================================

import { useSocketInitializer } from "../../hooks/useSocket";

const SocketInitializer = () => {
  useSocketInitializer();
  return null;
};

export default SocketInitializer;
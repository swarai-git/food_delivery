// Customer-facing live delivery tracking page.
// Route: /orders/:orderId/track
// WHAT IT DOES:
// 1. Fetches initial tracking info from REST API
// 2. Connects to Socket.IO and joins order room
// 3. Receives live location updates from agent
// 4. Updates map marker in real time
// 5. Shows ETA that counts down as agent approaches
import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Phone, MessageCircle } from "lucide-react";
import { lazy, Suspense } from "react";

import ETACard from "../components/tracking/ETACard";
import { PageSpinner } from "../components/common/Spinner";
import { useTrackingInfo } from "../hooks/useDelivery";
import { getSocket } from "../socket/socketClient";
import useAuthStore from "../store/authStore";


const DeliveryMap = lazy(() => import("../components/tracking/DeliveryMap"));

export default function TrackOrderPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();


  const { data: trackingInfo, isLoading } = useTrackingInfo(orderId);

  const [agentLocation, setAgentLocation] = useState(null);
  const [eta, setEta] = useState(null);
  const [deliveryStatus, setDeliveryStatus] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!orderId || !isAuthenticated) return;

    const socket = getSocket();
    if (!socket) return;

    socket.emit("customer:join", { orderId });

    socket.on("location:update", ({ latitude, longitude, eta: newEta }) => {
      setAgentLocation({ latitude, longitude });
      if (newEta) setEta(newEta);
    });

    // Agent came online
    socket.on("delivery:agent_online", ({ agentName }) => {
      console.log(`[Tracking] Agent ${agentName} is online`);
      setIsConnected(true);
    });

    // Order delivered
    socket.on("order:delivered", () => {
      setDeliveryStatus("DELIVERED");
      setEta(null);
    });

    socket.on("connect", () => setIsConnected(true));
    socket.on("disconnect", () => setIsConnected(false));

    return () => {
      socket.off("location:update");
      socket.off("delivery:agent_online");
      socket.off("order:delivered");
      socket.off("connect");
      socket.off("disconnect");
    };
  }, [orderId, isAuthenticated]);

  // ── Set initial location from REST data ───────────────────
  useEffect(() => {
    if (trackingInfo?.currentLatitude) {
      setAgentLocation({
        latitude: trackingInfo.currentLatitude,
        longitude: trackingInfo.currentLongitude,
      });
    }
    if (trackingInfo?.status) {
      setDeliveryStatus(trackingInfo.status);
    }
  }, [trackingInfo]);

  if (isLoading) return <PageSpinner />;

  if (!trackingInfo) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3">
        <p className="text-gray-500 font-medium">Tracking info not available yet.</p>
        <p className="text-sm text-gray-400">The delivery agent hasn't started yet.</p>
        <button
          onClick={() => navigate(`/orders/${orderId}`)}
          className="text-red-500 text-sm font-semibold hover:underline mt-2"
        >
          Back to Order
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">

      {/* ── Header ───────────────────────────────────────── */}
      <div className="bg-white shadow-sm px-4 py-3 flex items-center gap-3 sticky top-0 z-10">
        <button
          onClick={() => navigate(`/orders/${orderId}`)}
          className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div className="flex-1">
          <h1 className="font-bold text-gray-900">Live Tracking</h1>
          <p className="text-xs text-gray-500">
            Order #{orderId.slice(0, 8).toUpperCase()}
          </p>
        </div>
        {/* Connection indicator */}
        <div className="flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full ${isConnected ? "bg-green-500 animate-pulse" : "bg-gray-300"}`} />
          <span className="text-xs text-gray-400">{isConnected ? "Live" : "Connecting..."}</span>
        </div>
      </div>

      {/* ── Map ──────────────────────────────────────────── */}
      <div className="flex-1 relative" style={{ minHeight: "60vh" }}>
        <Suspense fallback={
          <div className="w-full h-full flex items-center justify-center bg-gray-100">
            <PageSpinner />
          </div>
        }>
          <DeliveryMap
            agentLat={agentLocation?.latitude}
            agentLng={agentLocation?.longitude}
            customerLat={trackingInfo.customerLatitude}
            customerLng={trackingInfo.customerLongitude}
            restaurantLat={trackingInfo.restaurant?.latitude}
            restaurantLng={trackingInfo.restaurant?.longitude}
            agentName={trackingInfo.agentName}
            restaurantName={trackingInfo.restaurant?.name}
            deliveryAddress={trackingInfo.deliveryAddress}
          />
        </Suspense>
      </div>

      {/* ── Bottom panel ─────────────────────────────────── */}
      <div className="bg-white rounded-t-3xl shadow-lg p-4 space-y-3 sticky bottom-0">

        {/* ETA Card */}
        <ETACard
          eta={eta}
          agentName={trackingInfo.agentName}
          status={deliveryStatus}
        />

        {/* Agent contact */}
        {deliveryStatus !== "DELIVERED" && trackingInfo.agentPhone && (
          <div className="flex gap-2">
            <a
              href={`tel:${trackingInfo.agentPhone}`}
              className="flex-1 flex items-center justify-center gap-2 border border-gray-200 text-gray-700 font-semibold text-sm py-3 rounded-xl hover:bg-gray-50 transition-colors"
            >
              <Phone className="w-4 h-4" />
              Call Agent
            </a>
            <button className="flex-1 flex items-center justify-center gap-2 border border-gray-200 text-gray-700 font-semibold text-sm py-3 rounded-xl hover:bg-gray-50 transition-colors">
              <MessageCircle className="w-4 h-4" />
              Message
            </button>
          </div>
        )}

        {/* Map legend */}
        <div className="flex items-center justify-center gap-4 text-xs text-gray-400 pt-1">
          <span>Delivery agent</span>
          <span>Your location</span>
          <span>Restaurant</span>
        </div>
      </div>
    </div>
  );
}

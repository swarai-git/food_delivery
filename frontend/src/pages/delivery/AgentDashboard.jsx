// ============================================================
// src/pages/delivery/AgentDashboard.jsx
// ============================================================

import { useState, useEffect, useRef } from "react";
import { MapPin, Package, Navigation, CheckCircle2, Clock, Bike } from "lucide-react";
import MainLayout        from "../../components/layout/MainLayout";
import { PageSpinner }   from "../../components/common/Spinner";
import Button            from "../../components/common/Button";
import toast             from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import {
  useAgentOrders,
  useAgentProfile,
  useUpdateAvailability,
  usePickupOrder,    // ← NEW
  useDeliverOrder,   // ← NEW
} from "../../hooks/useDelivery";
import useAuthStore      from "../../store/authStore";
import { getSocket }     from "../../socket/socketClient";
import LocationSimulator from "../../components/delivery/LocationSimulator";

// ── Single order card ─────────────────────────────────────────
const OrderCard = ({
  order,
  onPickup,
  onStartDelivery,
  onDeliver,
  isDelivering,
  isPickingUp,
  isDelivering2,
}) => {
  // ── Status-based button logic ─────────────────────────────
  // READY_FOR_PICKUP → show "Pick Up Order" button
  // OUT_FOR_DELIVERY → show "Start Delivery" + "Mark Delivered"
  const showPickup   = order.status === "READY_FOR_PICKUP";
  const showDelivery = order.status === "OUT_FOR_DELIVERY";

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="font-bold text-gray-900">
            Order #{order.id.slice(0, 8).toUpperCase()}
          </p>
          <p className="text-sm text-gray-500 mt-0.5">{order.restaurant?.name}</p>
        </div>
        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
          order.status === "OUT_FOR_DELIVERY"
            ? "bg-purple-100 text-purple-700"
            : "bg-green-100 text-green-700"
        }`}>
          {order.status.replace(/_/g, " ")}
        </span>
      </div>

      {/* Customer info */}
      <div className="bg-gray-50 rounded-xl p-3 mb-4 space-y-1.5">
        <div className="flex items-center gap-2 text-sm">
          <Package className="w-4 h-4 text-gray-400" />
          <span className="font-medium text-gray-700">{order.user?.name}</span>
          <span className="text-gray-400">·</span>
          <span className="text-gray-500">{order.user?.phone}</span>
        </div>
        <div className="flex items-start gap-2 text-sm">
          <MapPin className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
          <span className="text-gray-600">{order.deliveryAddress}</span>
        </div>
      </div>

      {/* Items preview */}
      <div className="mb-4 space-y-1">
        {order.orderItems?.slice(0, 3).map((item, i) => (
          <p key={i} className="text-xs text-gray-500">
            {item.quantity}× {item.itemName}
          </p>
        ))}
      </div>

      {/* ── Action buttons based on status ──────────────────── */}

      {/* READY_FOR_PICKUP → Pick Up button */}
      {showPickup && (
        <Button
          variant="primary"
          fullWidth
          loading={isPickingUp}
          onClick={() => onPickup(order.id)}
          className="bg-blue-500 hover:bg-blue-600"
        >
          <Package className="w-4 h-4" />
          Pick Up Order
        </Button>
      )}

      {/* OUT_FOR_DELIVERY → Start Delivery + Mark Delivered */}
      {showDelivery && (
        <div className="space-y-2">
          {!isDelivering && (
            <Button
              variant="primary"
              fullWidth
              onClick={() => onStartDelivery(order)}
            >
              <Navigation className="w-4 h-4" />
              Start Location Sharing
            </Button>
          )}
          {isDelivering && (
            <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-xl p-3 mb-2">
              <Navigation className="w-4 h-4 text-blue-500 animate-pulse" />
              <span className="text-sm text-blue-700 font-medium">
                 Sharing live location...
              </span>
            </div>
          )}
          <Button
            fullWidth
            loading={isDelivering2}
            onClick={() => onDeliver(order.id)}
            className="bg-green-500 hover:bg-green-600 text-white font-bold"
          >
            <CheckCircle2 className="w-4 h-4" />
            Mark Delivered
          </Button>
        </div>
      )}
    </div>
  );
};

// ── Main dashboard ────────────────────────────────────────────
export default function AgentDashboard() {
  const { accessToken }   = useAuthStore();
  const queryClient       = useQueryClient();

  const { data,         isLoading }  = useAgentOrders();
  const { data: profile }            = useAgentProfile();
  const { mutate: updateAvailability } = useUpdateAvailability();
  const { mutate: pickupOrder,  isPending: isPickingUp  } = usePickupOrder();
 const { mutate: deliverOrder, isPending: isMarkingDelivered } = useDeliverOrder();

  const [activeOrderId,  setActiveOrderId]  = useState(null);
  const simulatorRef = useRef(null);

  const agent  = data?.agent;
  const orders = data?.orders ?? [];

  // ── Socket connection ─────────────────────────────────────
  useEffect(() => {
    if (!accessToken) return;
    const socket = getSocket();
    if (!socket) return;

    const refreshOrders = () => {
      queryClient.invalidateQueries({ queryKey: ["agentOrders"] });
    };

    // Listen for auto-assignment notification
    socket.on("agent:assigned", (data) => {
      toast.success(`New delivery assigned! Check your orders.`);
      refreshOrders();
    });

    socket.on("ORDER_STATUS_UPDATED", refreshOrders);
    socket.on("ORDER_CANCELLED", refreshOrders);

    return () => {
      simulatorRef.current?.stop();
      socket.off("agent:assigned");
      socket.off("ORDER_STATUS_UPDATED", refreshOrders);
      socket.off("ORDER_CANCELLED", refreshOrders);
    };
  }, [accessToken, queryClient]);

  // ── Pick up order ─────────────────────────────────────────
  // Uses POST /orders/:id/pickup (Module 2 business endpoint)
  const handlePickup = (orderId) => {
    pickupOrder(orderId);
  };

  // ── Start location sharing ────────────────────────────────
  const handleStartDelivery = (order) => {
    setActiveOrderId(order.id);

    const socket = connectSocket();
    socket.emit("agent:join", { orderId: order.id });

    const restaurantLat = order.restaurant?.latitude  ?? 19.0760;
    const restaurantLng = order.restaurant?.longitude ?? 72.8777;
    const customerLat   = order.address?.latitude     ?? 19.0860;
    const customerLng   = order.address?.longitude    ?? 72.8877;

    simulatorRef.current = new LocationSimulator({
      startLat: restaurantLat,
      startLng: restaurantLng,
      endLat:   customerLat,
      endLng:   customerLng,
      steps:    40,
      onLocationUpdate: ({ latitude, longitude, speed, accuracy }) => {
        socket.emit("agent:location", {
          orderId: order.id,
          latitude,
          longitude,
          speed,
          accuracy,
        });
      },
      onArrived: () => {
        toast("Arrived at destination! Mark as delivered.");
      },
    });

    simulatorRef.current.start();
  };

  // ── Mark delivered ────────────────────────────────────────
  // Uses POST /orders/:id/deliver (Module 2 business endpoint)
const handleDeliver = (orderId) => {
  simulatorRef.current?.stop();
  setActiveOrderId(null);

  deliverOrder(orderId);
};

  if (isLoading) return <MainLayout><PageSpinner /></MainLayout>;

  return (
    <MainLayout>
      <div className="max-w-2xl mx-auto px-4 py-6">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-black text-gray-900">Delivery Dashboard</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {agent?.user?.name} · {agent?.vehicleType}
            </p>
          </div>

          {/* Availability toggle */}
          <button
            onClick={() => updateAvailability(
              agent?.availabilityStatus === "AVAILABLE" ? "OFFLINE" : "AVAILABLE"
            )}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold border transition-all ${
              agent?.availabilityStatus === "AVAILABLE"
                ? "bg-green-50 text-green-700 border-green-200"
                : "bg-gray-50 text-gray-500 border-gray-200"
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${
              agent?.availabilityStatus === "AVAILABLE" ? "bg-green-500" : "bg-gray-400"
            }`} />
            {agent?.availabilityStatus === "AVAILABLE" ? "Available" : "Offline"}
          </button>
        </div>

        {/* Orders list */}
        {orders.length === 0 ? (
          <div className="text-center py-16">
            <Bike className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="font-semibold text-gray-500">No orders assigned yet</p>
            <p className="text-sm text-gray-400 mt-1">
              Stay available to receive deliveries
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onPickup={handlePickup}
                onStartDelivery={handleStartDelivery}
                onDeliver={handleDeliver}
                isPickingUp={isPickingUp}
                isDelivering={activeOrderId === order.id}
                isDelivering2={isMarkingDelivered}
              />
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
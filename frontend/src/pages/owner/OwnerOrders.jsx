import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import Button from "../../components/common/Button";
import { getSocket } from "../../socket/socketClient";
import useAuthStore from "../../store/authStore";
import {
  ShoppingBag, Clock, ChevronDown, ChevronUp,
  CheckCircle2, XCircle, Package, Bell,
  RefreshCw, MapPin, Phone, UtensilsCrossed,
} from "lucide-react";
import MainLayout    from "../../components/layout/MainLayout";
import { PageSpinner } from "../../components/common/Spinner";
import EmptyState    from "../../components/common/EmptyState";
import { useRestaurantOrders, useOwnerUpdateOrderStatus } from "../../hooks/useOrders";
import { formatCurrency } from "../../utils/format";

// ── Status config ─────────────────────────────────────────────
const STATUS_CONFIG = {
  PENDING: {
    label:  "New Orders",
    color:  "bg-red-500",
    text:   "text-red-600",
    bg:     "bg-red-50",
    border: "border-red-200",
    badge:  "bg-red-100 text-red-700",
    pulse:  true,
  },
  CONFIRMED: {
    label:  "Confirmed",
    color:  "bg-blue-500",
    text:   "text-blue-600",
    bg:     "bg-blue-50",
    border: "border-blue-200",
    badge:  "bg-blue-100 text-blue-700",
    pulse:  false,
  },
  PREPARING: {
    label:  "Preparing",
    color:  "bg-orange-500",
    text:   "text-orange-600",
    bg:     "bg-orange-50",
    border: "border-orange-200",
    badge:  "bg-orange-100 text-orange-700",
    pulse:  false,
  },
  READY_FOR_PICKUP: {
    label:  "Ready for Pickup",
    color:  "bg-green-500",
    text:   "text-green-600",
    bg:     "bg-green-50",
    border: "border-green-200",
    badge:  "bg-green-100 text-green-700",
    pulse:  false,
  },
  OUT_FOR_DELIVERY: {
    label:  "Out for Delivery",
    color:  "bg-purple-500",
    text:   "text-purple-600",
    bg:     "bg-purple-50",
    border: "border-purple-200",
    badge:  "bg-purple-100 text-purple-700",
    pulse:  false,
  },
};

// What buttons to show for each status
const ACTION_BUTTONS = {
  PENDING: [
    { label: " Accept Order", endpoint: "accept", style: "bg-green-500 hover:bg-green-600 text-white" },
    { label: " Reject Order", endpoint: "reject", style: "bg-red-100 hover:bg-red-200 text-red-700"  },
  ],
  CONFIRMED: [
    { label: " Start Preparing", endpoint: "start-preparing", style: "bg-orange-500 hover:bg-orange-600 text-white" },
  ],
  PREPARING: [
    { label: " Mark Ready for Pickup", endpoint: "ready", style: "bg-green-500 hover:bg-green-600 text-white" },
  ],
  READY_FOR_PICKUP: [],
  OUT_FOR_DELIVERY: [],
};

// ── Timer — shows how long order has been waiting ─────────────
const OrderTimer = ({ createdAt }) => {
  const minutes = Math.floor((Date.now() - new Date(createdAt)) / 60000);
  const isUrgent = minutes > 10;

  return (
    <span className={`flex items-center gap-1 text-xs font-semibold ${
      isUrgent ? "text-red-500" : "text-gray-400"
    }`}>
      <Clock className="w-3 h-3" />
      {minutes < 1 ? "Just now" : `${minutes}m ago`}
      {isUrgent && " ⚠️"}
    </span>
  );
};

// ── Single order card ─────────────────────────────────────────
const OrderCard = ({ order, onStatusUpdate, isUpdating }) => {
  const [expanded, setExpanded] = useState(order.status === "PENDING");
  const cfg     = STATUS_CONFIG[order.status];
  const actions = ACTION_BUTTONS[order.status] ?? [];

  return (
    <div className={`border-2 ${cfg?.border ?? "border-gray-200"} rounded-2xl overflow-hidden bg-white`}>

      {/* Card header */}
      <div
        className={`${cfg?.bg ?? "bg-gray-50"} px-4 py-3 flex items-center justify-between cursor-pointer`}
        onClick={() => setExpanded((e) => !e)}
      >
        <div className="flex items-center gap-3">
          {/* Pulse dot for new orders */}
          {cfg?.pulse && (
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500" />
            </span>
          )}

          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-gray-900 text-sm">
                #{order.id.slice(0, 8).toUpperCase()}
              </span>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${cfg?.badge}`}>
                {cfg?.label ?? order.status}
              </span>
            </div>
            <OrderTimer createdAt={order.createdAt} />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-black text-gray-900">{formatCurrency(order.totalAmount)}</span>
          {expanded
            ? <ChevronUp   className="w-4 h-4 text-gray-400" />
            : <ChevronDown className="w-4 h-4 text-gray-400" />
          }
        </div>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="px-4 pb-4 pt-3">

          {/* Customer info */}
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="font-semibold text-gray-900 text-sm">{order.user?.name}</p>
              <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                <MapPin className="w-3 h-3" />
                {order.deliveryAddress}
              </div>
            </div>
            {order.user?.phone && (
              <a
                href={`tel:${order.user.phone}`}
                className="flex items-center gap-1.5 text-xs text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg font-semibold hover:bg-blue-100 transition-colors"
              >
                <Phone className="w-3 h-3" />
                Call
              </a>
            )}
          </div>

          {/* Order items */}
          <div className="bg-gray-50 rounded-xl p-3 mb-3 space-y-2">
            {order.orderItems?.map((item) => (
              <div key={item.id} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  {/* Veg/Non-veg dot */}
                  <span className={`w-3 h-3 rounded-sm border-2 flex items-center justify-center flex-shrink-0 ${
                    item.menuItem?.isVeg !== false
                      ? "border-green-500"
                      : "border-red-500"
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      item.menuItem?.isVeg !== false ? "bg-green-500" : "bg-red-500"
                    }`} />
                  </span>
                  <span className="text-gray-700">
                    {item.quantity}× {item.itemName}
                  </span>
                </div>
                <span className="font-medium text-gray-900">
                  {formatCurrency(item.itemPrice * item.quantity)}
                </span>
              </div>
            ))}

            {/* Total */}
            <div className="border-t border-gray-200 pt-2 flex justify-between text-sm font-bold text-gray-900">
              <span>Total</span>
              <span>{formatCurrency(order.totalAmount)}</span>
            </div>
          </div>

          {/* Special instructions */}
          {order.specialInstructions && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 mb-3">
              <p className="text-xs font-semibold text-yellow-700 mb-0.5">📝 Special Instructions</p>
              <p className="text-sm text-yellow-800">{order.specialInstructions}</p>
            </div>
          )}

          {/* Payment info */}
          <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
            <span>Payment: {order.payment?.method === "CASH_ON_DELIVERY" ? "💵 COD" : "💳 Online"}</span>
            <span className={`font-semibold ${
              order.payment?.status === "PAID" ? "text-green-600" : "text-yellow-600"
            }`}>
              {order.payment?.status === "PAID" ? "✓ Paid" : "Pending"}
            </span>
          </div>

          {/* Delivery agent info (if assigned) */}
          {order.deliveryAgent && (
            <div className="bg-purple-50 border border-purple-200 rounded-xl p-3 mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-purple-700">🛵 Delivery Agent</p>
                <p className="text-sm font-bold text-purple-900">{order.deliveryAgent.user?.name}</p>
              </div>
              <a
                href={`tel:${order.deliveryAgent.user?.phone}`}
                className="text-xs text-purple-600 bg-purple-100 px-3 py-1.5 rounded-lg font-semibold"
              >
                Call Agent
              </a>
            </div>
          )}

          {/* Action buttons */}
          {actions.length > 0 && (
            <div className="flex gap-2">
              {actions.map((action) => (
                <button
                   key={action.endpoint}
                  disabled={isUpdating}
                  onClick={() => onStatusUpdate(order.id, action.endpoint)}
                  className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${action.style}`}
                >
                  {isUpdating ? "Updating..." : action.label}
                </button>
              ))}
            </div>
          )}

          {/* Waiting for agent message */}
          {order.status === "READY_FOR_PICKUP" && !order.deliveryAgent && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 text-center">
              <p className="text-sm text-yellow-700 font-semibold">
                ⏳ Waiting for delivery agent to be assigned
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ── Status column ─────────────────────────────────────────────
const StatusColumn = ({ status, orders, onStatusUpdate, updatingId }) => {
  const cfg = STATUS_CONFIG[status];
  if (!orders?.length && status !== "PENDING") return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className={`w-3 h-3 rounded-full ${cfg?.color ?? "bg-gray-400"}`} />
        <h3 className="font-bold text-gray-900 text-sm">{cfg?.label ?? status}</h3>
        {orders?.length > 0 && (
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${cfg?.badge}`}>
            {orders.length}
          </span>
        )}
      </div>

      {orders?.length === 0 ? (
        <div className="border-2 border-dashed border-gray-200 rounded-2xl p-6 text-center">
          <p className="text-xs text-gray-400">No orders here</p>
        </div>
      ) : (
        orders.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            onStatusUpdate={onStatusUpdate}
            isUpdating={updatingId === order.id}
          />
        ))
      )}
    </div>
  );
};

// ── Main page ─────────────────────────────────────────────────
export default function OwnerOrders() {
  const { data, isLoading, refetch, isFetching } = useRestaurantOrders();
  const { mutate: updateStatus, isPending, variables } = useOwnerUpdateOrderStatus();

  const orders = data?.orders ?? [];

  // Group orders by status
  const grouped = orders.reduce((acc, order) => {
    acc[order.status] = acc[order.status] ?? [];
    acc[order.status].push(order);
    return acc;
  }, {});

  const activeStatuses = ["PENDING", "CONFIRMED", "PREPARING", "READY_FOR_PICKUP", "OUT_FOR_DELIVERY"];

  const handleStatusUpdate = (orderId, endpoint) => {
  updateStatus({ orderId, endpoint });
};

  const queryClient = useQueryClient();
  const { accessToken } = useAuthStore();

  useEffect(() => {
    if (!accessToken) return;
    const socket = getSocket();
    if (!socket) return;

    const refreshOrders = () => {
      queryClient.invalidateQueries({ queryKey: ["restaurantOrders"] });
      queryClient.invalidateQueries({ queryKey: ["pendingOrdersCount"] });
    };

    socket.on("ORDER_NEW", refreshOrders);
    socket.on("ORDER_STATUS_UPDATED", refreshOrders);
    socket.on("ORDER_CANCELLED", refreshOrders);

    return () => {
      socket.off("ORDER_NEW", refreshOrders);
      socket.off("ORDER_STATUS_UPDATED", refreshOrders);
      socket.off("ORDER_CANCELLED", refreshOrders);
    };
  }, [accessToken, queryClient]);

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 py-6">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-black text-gray-900">Order Management</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {orders.length} active order{orders.length !== 1 ? "s" : ""} ·
              <span className="text-xs text-gray-400 ml-1">Auto-refreshes every 15s</span>
            </p>
          </div>

          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center gap-2 text-sm font-semibold text-gray-600 bg-white border border-gray-200 px-4 py-2 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {/* New order alert */}
        {(grouped["PENDING"]?.length ?? 0) > 0 && (
          <div className="bg-red-500 text-white rounded-2xl p-4 mb-6 flex items-center gap-3 animate-pulse">
            <Bell className="w-5 h-5 flex-shrink-0" />
            <p className="font-bold">
              🔔 {grouped["PENDING"].length} new order{grouped["PENDING"].length > 1 ? "s" : ""} waiting for your response!
            </p>
          </div>
        )}

        {isLoading ? (
          <PageSpinner />
        ) : orders.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="No active orders"
            description="New orders will appear here automatically."
          />
        ) : (
          // Kanban-style columns
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5 gap-5">
            {activeStatuses.map((status) => (
              <StatusColumn
                key={status}
                status={status}
                orders={grouped[status] ?? []}
                onStatusUpdate={handleStatusUpdate}
                updatingId={isPending ? variables?.orderId : null}
              />
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}

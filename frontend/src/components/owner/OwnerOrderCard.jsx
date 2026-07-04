// src/components/owner/OwnerOrderCard.jsx
import { useState } from "react";
import { Clock, MapPin, ChevronDown } from "lucide-react";
import OrderStatusBadge from "../order/OrderStatusBadge";
import VegDot from "../common/VegDot";
import { formatCurrency, formatDate } from "../../utils/format";
import { useUpdateOrderStatus } from "../../hooks/useOrders";

// Valid next statuses from current
const NEXT_STATUSES = {
  PENDING:          ["CONFIRMED", "REJECTED"],
  CONFIRMED:        ["PREPARING"],
  PREPARING:        ["READY_FOR_PICKUP"],
  READY_FOR_PICKUP: ["OUT_FOR_DELIVERY"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
};

const STATUS_LABELS = {
  CONFIRMED:        "✅ Confirm Order",
  REJECTED:         "❌ Reject Order",
  PREPARING:        "👨‍🍳 Start Preparing",
  READY_FOR_PICKUP: "📦 Mark Ready",
  OUT_FOR_DELIVERY: "🛵 Out for Delivery",
  DELIVERED:        "✔ Mark Delivered",
};

const OwnerOrderCard = ({ order }) => {
  const { mutate: updateStatus, isPending } = useUpdateOrderStatus();
  const [expanded, setExpanded] = useState(false);

  const nextStatuses = NEXT_STATUSES[order.status] || [];
  const isDone = ["DELIVERED", "CANCELLED", "REJECTED"].includes(order.status);

  return (
    <div className="bg-white rounded-2xl shadow-card overflow-hidden">
      {/* Top bar */}
      <div className={`h-1.5 w-full ${
        order.status === "PENDING"   ? "bg-yellow-400" :
        order.status === "CONFIRMED" ? "bg-blue-400" :
        order.status === "PREPARING" ? "bg-orange-400" :
        order.status === "DELIVERED" ? "bg-green-400" :
        order.status === "CANCELLED" || order.status === "REJECTED" ? "bg-red-400" :
        "bg-gray-300"
      }`} />

      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <p className="font-black text-gray-900 text-sm font-mono">
              #{order.id.slice(0, 8).toUpperCase()}
            </p>
            <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
              <Clock size={11} /> {formatDate(order.createdAt)}
            </p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        {/* Customer + Address */}
        <div className="bg-gray-50 rounded-xl p-3 mb-3 space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-gray-600">
            <span className="font-semibold">👤</span>
            <span>{order.user?.name}</span>
            <span className="text-gray-400">{order.user?.email}</span>
          </div>
          <div className="flex items-start gap-2 text-xs text-gray-500">
            <MapPin size={11} className="mt-0.5 flex-shrink-0" />
            <span className="line-clamp-2">{order.deliveryAddress}</span>
          </div>
        </div>

        {/* Items — toggleable */}
        <button
          onClick={() => setExpanded((e) => !e)}
          className="w-full flex items-center justify-between text-xs text-gray-500 hover:text-gray-700 mb-2"
        >
          <span>
            {order._count?.orderItems ?? order.orderItems?.length ?? 0} items ·{" "}
            <span className="font-bold text-gray-800">
              {formatCurrency(order.totalAmount)}
            </span>
          </span>
          <ChevronDown
            size={14}
            className={`transition-transform ${expanded ? "rotate-180" : ""}`}
          />
        </button>

        {expanded && order.orderItems && (
          <div className="space-y-2 mb-3 pl-1">
            {order.orderItems.map((item) => (
              <div key={item.id} className="flex items-center gap-2 text-xs">
                <VegDot isVeg={item.menuItem?.isVeg ?? true} size="sm" />
                <span className="flex-1 text-gray-700">
                  {item.quantity}× {item.itemName}
                </span>
                <span className="font-medium text-gray-900">
                  {formatCurrency(item.itemPrice * item.quantity)}
                </span>
              </div>
            ))}

            {/* Payment method */}
            <div className="pt-2 border-t border-gray-100 text-xs text-gray-500">
              💳 {order.paymentMethod === "CASH_ON_DELIVERY" ? "Cash on Delivery" : "Online"}
              {order.specialInstructions && (
                <p className="mt-1 text-gray-400 italic">
                  Note: {order.specialInstructions}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Action buttons */}
        {!isDone && nextStatuses.length > 0 && (
          <div className="flex gap-2 mt-2">
            {nextStatuses.map((status) => (
              <button
                key={status}
                onClick={() => updateStatus({ id: order.id, status })}
                disabled={isPending}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all disabled:opacity-50 ${
                  status === "REJECTED" || status === "CANCELLED"
                    ? "bg-red-50 text-red-600 hover:bg-red-100 border border-red-200"
                    : "bg-primary-500 text-white hover:bg-primary-600"
                }`}
              >
                {STATUS_LABELS[status] || status}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OwnerOrderCard;
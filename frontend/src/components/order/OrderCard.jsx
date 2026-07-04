// src/components/order/OrderCard.jsx
import { Link } from "react-router-dom";
import { ChevronRight, Store, Clock } from "lucide-react";
import OrderStatusBadge from "./OrderStatusBadge";
import { formatCurrency, formatShortDate } from "../../utils/format";

const OrderCard = ({ order }) => {
  const itemNames = order.orderItems
    ?.slice(0, 2)
    .map((i) => `${i.quantity}× ${i.itemName}`)
    .join(", ");

  const moreCount = (order.orderItems?.length || 0) - 2;

  return (
    <Link to={`/orders/${order.id}`} className="block group">
      <div className="bg-white rounded-2xl shadow-card hover:shadow-card-hover transition-shadow p-4">
        <div className="flex items-start gap-4">
          {/* Restaurant icon */}
          <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <Store size={22} className="text-primary-500" />
          </div>

          {/* Order info */}
          <div className="flex-1 min-w-0">
            {/* Top row */}
            <div className="flex items-start justify-between gap-2 mb-1">
              <p className="font-bold text-gray-900 text-sm line-clamp-1">
                {order.restaurant?.name || "Restaurant"}
              </p>
              <OrderStatusBadge status={order.status} size="sm" />
            </div>

            {/* Items */}
            <p className="text-xs text-gray-500 line-clamp-1 mb-2">
              {itemNames}
              {moreCount > 0 && (
                <span className="text-gray-400"> +{moreCount} more</span>
              )}
            </p>

            {/* Bottom row */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-xs text-gray-400">
                <span className="flex items-center gap-1">
                  <Clock size={11} />
                  {formatShortDate(order.createdAt)}
                </span>
                <span className="font-semibold text-gray-700">
                  {formatCurrency(order.totalAmount)}
                </span>
              </div>

              <ChevronRight
                size={16}
                className="text-gray-300 group-hover:text-primary-400 transition-colors"
              />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default OrderCard;
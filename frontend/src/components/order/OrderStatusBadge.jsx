// src/components/order/OrderStatusBadge.jsx
import { getOrderStatusColor, getOrderStatusLabel } from "../../utils/format";

const OrderStatusBadge = ({ status, size = "md" }) => {
  const sizes = {
    sm: "text-xs px-2 py-0.5",
    md: "text-xs px-2.5 py-1",
    lg: "text-sm px-3 py-1.5",
  };

  return (
    <span
      className={`inline-flex items-center font-semibold rounded-full ${sizes[size]} ${getOrderStatusColor(status)}`}
    >
      {getOrderStatusLabel(status)}
    </span>
  );
};

export default OrderStatusBadge;
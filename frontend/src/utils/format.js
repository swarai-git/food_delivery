// ============================================================
// src/utils/format.js
// ============================================================

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatDate = (dateString) => {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateString));
};

export const formatShortDate = (dateString) => {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(dateString));
};

export const getOrderStatusColor = (status) => {
  const colors = {
    PENDING:          "bg-yellow-100 text-yellow-700",
    CONFIRMED:        "bg-blue-100 text-blue-700",
    PREPARING:        "bg-orange-100 text-orange-700",
    READY_FOR_PICKUP: "bg-purple-100 text-purple-700",
    OUT_FOR_DELIVERY: "bg-indigo-100 text-indigo-700",
    DELIVERED:        "bg-green-100 text-green-700",
    CANCELLED:        "bg-red-100 text-red-700",
    REJECTED:         "bg-gray-100 text-gray-600",
  };
  return colors[status] || "bg-gray-100 text-gray-600";
};

export const getOrderStatusLabel = (status) => {
  const labels = {
    PENDING:          "Order Placed",
    CONFIRMED:        "Confirmed",
    PREPARING:        "Being Prepared",
    READY_FOR_PICKUP: "Ready for Pickup",
    OUT_FOR_DELIVERY: "Out for Delivery",
    DELIVERED:        "Delivered",
    CANCELLED:        "Cancelled",
    REJECTED:         "Rejected",
  };
  return labels[status] || status;
};

export const truncate = (str, length = 60) => {
  if (!str) return "";
  return str.length > length ? str.slice(0, length) + "..." : str;
};
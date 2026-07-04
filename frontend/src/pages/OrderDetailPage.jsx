// src/pages/OrderDetailPage.jsx
import { useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ChevronLeft, Store, MapPin, CreditCard,
  FileText, Clock, Wifi,
} from "lucide-react";
import MainLayout from "../components/layout/MainLayout";
import OrderStatusBadge from "../components/order/OrderStatusBadge";
import OrderTimeline from "../components/order/OrderTimeline";
import VegDot from "../components/common/VegDot";
import Button from "../components/common/Button";
import { PageSpinner } from "../components/common/Spinner";
import { useOrder, useCancelOrder } from "../hooks/useOrders";
import { useOrderSocket } from "../hooks/useSocket";
import { useQueryClient } from "@tanstack/react-query";
import { formatCurrency, formatDate } from "../utils/format";

const CANCELLABLE = ["PENDING", "CONFIRMED"];

const Section = ({ title, icon: Icon, children }) => (
  <div className="bg-white rounded-2xl shadow-card p-5">
    <div className="flex items-center gap-2 mb-4">
      {Icon && <Icon size={16} className="text-primary-500" />}
      <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wide">
        {title}
      </h3>
    </div>
    {children}
  </div>
);

const OrderDetailPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: order, isLoading } = useOrder(orderId);
  const { mutate: cancelOrder, isPending: cancelling } = useCancelOrder();

  // Live socket updates — invalidates React Query cache when status changes
  const handleStatusUpdate = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["order", orderId] });
  }, [orderId, queryClient]);

  useOrderSocket(orderId, handleStatusUpdate);

  if (isLoading) return <MainLayout><PageSpinner /></MainLayout>;

  if (!order) {
    return (
      <MainLayout>
        <div className="text-center py-20 text-gray-500">Order not found.</div>
      </MainLayout>
    );
  }

  const canCancel = CANCELLABLE.includes(order.status);
  const isActive  = !["DELIVERED", "CANCELLED", "REJECTED"].includes(order.status);

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto px-4 py-6">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/orders")}
              className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <ChevronLeft size={20} className="text-gray-600" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black text-gray-900">Order Detail</h1>
                {/* Live tracking badge — only shown for active orders */}
                {isActive && (
                  <span className="flex items-center gap-1 text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full border border-green-200">
                    <Wifi size={10} className="animate-pulse" />
                    Live
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-400 font-mono mt-0.5">
                #{order.id.slice(0, 8).toUpperCase()}
              </p>
            </div>
          </div>
          <OrderStatusBadge status={order.status} size="lg" />
        </div>

        <div className="flex flex-col lg:flex-row gap-5">

          {/* ── Left column ───────────────────────────────── */}
          <div className="flex-1 space-y-4">

            {/* Restaurant */}
            <Section title="Restaurant" icon={Store}>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                  <Store size={22} className="text-primary-500" />
                </div>
                <div>
                  <p className="font-bold text-gray-900">
                    {order.restaurant?.name}
                  </p>
                  <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                    <Clock size={11} />
                    Ordered on {formatDate(order.createdAt)}
                  </p>
                </div>
              </div>
            </Section>

            {/* Items */}
            <Section title="Items Ordered" icon={FileText}>
              <div className="space-y-3">
                {order.orderItems?.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3"
                  >
                    <VegDot isVeg={item.menuItem?.isVeg ?? true} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 line-clamp-1">
                        {item.itemName}
                      </p>
                      <p className="text-xs text-gray-400">
                        {formatCurrency(item.itemPrice)} × {item.quantity}
                      </p>
                    </div>
                    <p className="text-sm font-bold text-gray-800">
                      {formatCurrency(item.itemPrice * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>

              {/* Bill */}
              <div className="mt-4 pt-4 border-t border-dashed border-gray-200 space-y-2 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Item total</span>
                  <span>{formatCurrency(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Delivery fee</span>
                  <span>{formatCurrency(order.deliveryFee)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>GST</span>
                  <span>{formatCurrency(order.taxAmount)}</span>
                </div>
                <div className="flex justify-between font-bold text-base pt-1 border-t border-gray-200">
                  <span>Total Paid</span>
                  <span className="text-primary-500">
                    {formatCurrency(order.totalAmount)}
                  </span>
                </div>
              </div>
            </Section>

            {/* Delivery address */}
            <Section title="Delivery Address" icon={MapPin}>
              <p className="text-sm text-gray-700 leading-relaxed">
                {order.deliveryAddress}
              </p>
            </Section>

            {/* Payment */}
            <Section title="Payment" icon={CreditCard}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {order.paymentMethod === "CASH_ON_DELIVERY"
                      ? "Cash on Delivery"
                      : "Online Payment"}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {order.payment?.paidAt
                      ? `Paid on ${formatDate(order.payment.paidAt)}`
                      : "Payment pending"}
                  </p>
                </div>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                  order.paymentStatus === "PAID"
                    ? "bg-green-100 text-green-700"
                    : order.paymentStatus === "FAILED"
                    ? "bg-red-100 text-red-600"
                    : "bg-yellow-100 text-yellow-700"
                }`}>
                  {order.paymentStatus}
                </span>
              </div>
            </Section>

            {/* Special instructions */}
            {order.specialInstructions && (
              <Section title="Special Instructions" icon={FileText}>
                <p className="text-sm text-gray-600 italic">
                  "{order.specialInstructions}"
                </p>
              </Section>
            )}

            {/* Cancel button */}
            {canCancel && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-red-700">
                    Need to cancel?
                  </p>
                  <p className="text-xs text-red-500 mt-0.5">
                    You can cancel while the order hasn't started preparation.
                  </p>
                </div>
                <Button
                  variant="danger"
                  size="sm"
                  loading={cancelling}
                  onClick={() => cancelOrder(order.id)}
                >
                  Cancel Order
                </Button>
              </div>
            )}
          </div>

          {/* ── Right column: Timeline ────────────────────── */}
          <div className="lg:w-72 flex-shrink-0">
            <div className="bg-white rounded-2xl shadow-card p-5 sticky top-20">
              <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wide mb-5">
                Order Progress
              </h3>
              <OrderTimeline status={order.status} />

              {/* Timestamps */}
              <div className="mt-5 pt-4 border-t border-gray-100 space-y-2">
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Placed</span>
                  <span>{formatDate(order.createdAt)}</span>
                </div>
                {order.confirmedAt && (
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Confirmed</span>
                    <span>{formatDate(order.confirmedAt)}</span>
                  </div>
                )}
                {order.deliveredAt && (
                  <div className="flex justify-between text-xs text-green-600 font-medium">
                    <span>Delivered</span>
                    <span>{formatDate(order.deliveredAt)}</span>
                  </div>
                )}
                {order.cancelledAt && (
                  <div className="flex justify-between text-xs text-red-500">
                    <span>Cancelled</span>
                    <span>{formatDate(order.cancelledAt)}</span>
                  </div>
                )}
              </div>

              {/* Reorder button */}
              {order.status === "DELIVERED" && (
                <Button
                  variant="outline"
                  fullWidth
                  size="sm"
                  className="mt-4"
                  onClick={() =>
                    navigate(`/restaurants/${order.restaurantId}`)
                  }
                >
                  Reorder from {order.restaurant?.name}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default OrderDetailPage;
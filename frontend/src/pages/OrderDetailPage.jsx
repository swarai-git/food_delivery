
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft, CheckCircle2, Clock, Package,
  Bike, Home, XCircle, CreditCard, IndianRupee,
  ReceiptText, AlertCircle, RefreshCw, Navigation,
} from "lucide-react";

import { useOrder, useCancelOrder, useDownloadInvoice } from "../hooks/useOrders";
import { usePaymentByOrderId, useMockPaymentCheckout } from "../hooks/usePayment";
import MockPaymentModal from "../components/payment/MockPaymentModal";
import useAuthStore from "../store/authStore";
import PageSpinner from "../components/common/Spinner";
import Button from "../components/common/Button";
import { getSocket } from "../socket/socketClient";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

const ORDER_STEPS = [
  { status: "PENDING", label: "Order Placed", icon: ReceiptText },
  { status: "CONFIRMED", label: "Confirmed", icon: CheckCircle2 },
  { status: "PREPARING", label: "Preparing", icon: Package },
  { status: "READY_FOR_PICKUP", label: "Ready", icon: Clock },
  { status: "OUT_FOR_DELIVERY", label: "On the way", icon: Bike },
  { status: "DELIVERED", label: "Delivered", icon: Home },
];

const STATUS_ORDER = ORDER_STEPS.map((s) => s.status);

const isCancelledOrRejected = (status) =>
  status === "CANCELLED" || status === "REJECTED";

const PAYMENT_STATUS_CONFIG = {
  PAID: { label: "Paid", class: "bg-green-100 text-green-700", icon: CheckCircle2 },
  PENDING: { label: "Pending", class: "bg-yellow-100 text-yellow-700", icon: Clock },
  FAILED: { label: "Failed", class: "bg-red-100 text-red-700", icon: XCircle },
  REFUNDED: { label: "Refunded", class: "bg-purple-100 text-purple-700", icon: RefreshCw },
};

const TimelineStep = ({ step, currentStatus, isLast }) => {
  const currentIndex = STATUS_ORDER.indexOf(currentStatus);
  const stepIndex = STATUS_ORDER.indexOf(step.status);
  const isDone = stepIndex <= currentIndex;

  // Fix: Only pulse "In progress" if it's the current step AND it's not a terminal state (like Delivered).
  const isTerminal = currentStatus === "DELIVERED" || isCancelledOrRejected(currentStatus);
  const isActive = stepIndex === currentIndex && !isTerminal;

  const Icon = step.icon;

  return (
    <div className="flex items-start gap-3">
      <div className="flex flex-col items-center">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${isDone
          ? isActive
            ? "bg-red-500 text-white shadow-md shadow-red-200"
            : "bg-green-500 text-white"
          : "bg-gray-100 text-gray-400"
          }`}>
          {isDone && !isActive
            ? <CheckCircle2 className="w-4 h-4" />
            : <Icon className="w-4 h-4" />}
        </div>
        {!isLast && (
          <div className={`w-0.5 h-8 mt-1 ${isDone ? "bg-green-400" : "bg-gray-200"}`} />
        )}
      </div>
      <div className="pb-6">
        <p className={`text-sm font-medium ${isDone ? "text-gray-900" : "text-gray-400"}`}>
          {step.label}
        </p>
        {isActive && (
          <p className="text-xs text-red-500 mt-0.5 animate-pulse">In progress</p>
        )}
      </div>
    </div>
  );
};

const PaymentSection = ({ orderId, order }) => {
  const { data: payment, isLoading } = usePaymentByOrderId(orderId);
  const { openCheckout, isModalOpen, modalProps, isVerifying } = useMockPaymentCheckout();

  if (isLoading) return (
    <div className="card p-5 animate-pulse">
      <div className="h-4 bg-gray-200 rounded w-1/3 mb-3" />
      <div className="h-4 bg-gray-100 rounded w-2/3" />
    </div>
  );

  if (!payment) return null;

  const cfg = PAYMENT_STATUS_CONFIG[payment.status] ?? PAYMENT_STATUS_CONFIG.PENDING;
  const CfgIcon = cfg.icon;

  const canRetry =
    payment.status !== "PAID" &&
    order?.paymentMethod === "ONLINE" &&
    order?.status === "PENDING";

  return (
    <>
      <MockPaymentModal
        isOpen={isModalOpen}
        merchantName={order?.restaurant?.name ?? "QuickBite"}
        {...modalProps}
      />

      <div className="card p-5">
        <h2 className="font-semibold text-gray-900 flex items-center gap-2 mb-4">
          <CreditCard className="w-4 h-4 text-red-500" />
          Payment
        </h2>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Status</span>
            <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full ${cfg.class}`}>
              <CfgIcon className="w-3.5 h-3.5" />
              {cfg.label}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Method</span>
            <span className="text-sm font-medium text-gray-900">
              {payment.method === "ONLINE" ? "Online Payment" : "Cash on Delivery"}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Amount</span>
            <span className="text-sm font-semibold text-gray-900 flex items-center gap-0.5">
              <IndianRupee className="w-3.5 h-3.5" />
              {payment.amount.toFixed(0)}
            </span>
          </div>

          {payment.gatewayPaymentId && (
            <div className="flex items-start justify-between gap-4">
              <span className="text-sm text-gray-600 flex-shrink-0">Payment ID</span>
              <span className="text-xs font-mono text-gray-500 text-right break-all">
                {payment.gatewayPaymentId}
              </span>
            </div>
          )}

          {payment.failureReason && (
            <div className="flex items-start gap-2 mt-2 p-3 rounded-lg bg-red-50 border border-red-100">
              <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-600">{payment.failureReason}</p>
            </div>
          )}

          {canRetry && (
            <Button
              variant="primary"
              fullWidth
              className="mt-3"
              loading={isVerifying}
              onClick={() => openCheckout({
                orderId,
                amount: order?.totalAmount ?? 0,
                orderNumber: orderId.slice(0, 8).toUpperCase(),
              })}
            >
              Retry Payment
            </Button>
          )}
        </div>
      </div>
    </>
  );
};

export default function OrderDetailPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: order, isLoading } = useOrder(orderId);
  const { mutate: cancelOrder, isPending: cancelling } = useCancelOrder();
  const { mutate: downloadInvoice, isPending: downloadingInvoice } = useDownloadInvoice();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!orderId || !isAuthenticated) return;

    const socket = getSocket();
    if (!socket) return;

    // Join the order's tracking room to receive updates on this page too
    socket.emit("customer:join", { orderId: orderId });

    const handleStatusUpdate = () => {
      queryClient.invalidateQueries({ queryKey: ["order", orderId] });
      queryClient.invalidateQueries({ queryKey: ["payments", "order", orderId] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    };

    socket.on("order:status_updated", handleStatusUpdate);
    socket.on("order:delivered", handleStatusUpdate);

    return () => {
      socket.off("order:status_updated", handleStatusUpdate);
      socket.off("order:delivered", handleStatusUpdate);
    };
  }, [orderId, isAuthenticated, queryClient]);

  if (isLoading) return <PageSpinner />;

  if (!order) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-gray-500">Order not found.</p>
    </div>
  );

  const canCancel = order.status === "PENDING" || order.status === "CONFIRMED";
  const isCancelled = isCancelledOrRejected(order.status);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">

        <button
          onClick={() => navigate("/orders")}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-900 mb-6 transition-colors text-sm"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Orders
        </button>

        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Order #{order.id.slice(0, 8).toUpperCase()}
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {new Date(order.createdAt).toLocaleString("en-IN", {
                day: "2-digit", month: "short", year: "numeric",
                hour: "2-digit", minute: "2-digit",
              })}
            </p>
          </div>
          <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${isCancelled
            ? "bg-red-100 text-red-700"
            : order.status === "DELIVERED"
              ? "bg-green-100 text-green-700"
              : "bg-yellow-100 text-yellow-700"
            }`}>
            {order.status.replace(/_/g, " ")}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

          <div className="lg:col-span-2 space-y-4">

            {!isCancelled ? (
              <div className="card p-5">
                <h2 className="font-semibold text-gray-900 mb-5">Order Tracking</h2>
                {ORDER_STEPS.map((step, i) => (
                  <TimelineStep
                    key={step.status}
                    step={step}
                    currentStatus={order.status}
                    isLast={i === ORDER_STEPS.length - 1}
                  />
                ))}
              </div>
            ) : (
              <div className="card p-5">
                <div className="flex items-center gap-3 text-red-600">
                  <XCircle className="w-6 h-6" />
                  <div>
                    <p className="font-semibold">
                      Order {order.status === "REJECTED" ? "Rejected" : "Cancelled"}
                    </p>
                    {order.cancelledAt && (
                      <p className="text-sm text-gray-500">
                        {new Date(order.cancelledAt).toLocaleString("en-IN")}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="card p-5">
              <h2 className="font-semibold text-gray-900 mb-4">
                {order.restaurant?.name}
              </h2>
              <div className="space-y-3">
                {order.orderItems?.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-700">
                      {item.quantity}× {item.itemName}
                    </span>
                    <span className="font-medium text-gray-900">
                      ₹{(item.itemPrice * item.quantity).toFixed(0)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100 space-y-1.5">
                {[
                  { label: "Subtotal", value: `₹${(order.subtotal ?? 0).toFixed(0)}` },
                  { label: "Delivery fee", value: order.deliveryFee === 0 ? "Free" : `₹${(order.deliveryFee ?? 0).toFixed(0)}` },
                  { label: "GST (5%)", value: `₹${(order.taxAmount ?? 0).toFixed(0)}` },
                ].map((row) => (
                  <div key={row.label} className="flex justify-between text-sm text-gray-600">
                    <span>{row.label}</span>
                    <span>{row.value}</span>
                  </div>
                ))}
                <div className="flex justify-between text-base font-bold text-gray-900 pt-2 border-t border-gray-200">
                  <span>Total</span>
                  <span>₹{(order.totalAmount ?? 0).toFixed(0)}</span>
                </div>
              </div>
            </div>

            <div className="card p-5">
              <h2 className="font-semibold text-gray-900 mb-2">Delivery Address</h2>
              <p className="text-sm text-gray-600 leading-relaxed">{order.deliveryAddress}</p>
            </div>

            {order.specialInstructions && (
              <div className="card p-5">
                <h2 className="font-semibold text-gray-900 mb-2">Special Instructions</h2>
                <p className="text-sm text-gray-600 italic">"{order.specialInstructions}"</p>
              </div>
            )}
          </div>

          <div className="space-y-4">

            <PaymentSection orderId={orderId} order={order} />

            {order.status === "OUT_FOR_DELIVERY" && (
              <Link
                to={`/orders/${orderId}/track`}
                className="flex items-center justify-center gap-2 w-full bg-blue-500 hover:bg-blue-600 text-white font-bold text-sm py-3 px-4 rounded-xl transition-colors"
              >
                <Navigation className="w-4 h-4 animate-pulse" />
                Track Live Location
              </Link>
            )}

            {canCancel && (
              <div className="card p-5">
                <h2 className="font-semibold text-gray-900 mb-1">Need to cancel?</h2>
                <p className="text-xs text-gray-500 mb-3">
                  You can cancel before the restaurant starts preparing.
                </p>
                <Button
                  variant="danger"
                  fullWidth
                  loading={cancelling}
                  onClick={() => cancelOrder(orderId)}
                >
                  Cancel Order
                </Button>
              </div>
            )}

            {order.status === "DELIVERED" && (
              <div className="card p-5">
                <h2 className="font-semibold text-gray-900 mb-1 flex items-center gap-2">
                  <ReceiptText className="w-4 h-4 text-blue-500" />
                  Order Invoice
                </h2>
                <p className="text-xs text-gray-500 mb-3">
                  Download a PDF copy of your invoice for this order.
                </p>
                <Button
                  variant="primary"
                  fullWidth
                  loading={downloadingInvoice}
                  onClick={() => downloadInvoice(orderId)}
                >
                  Download Invoice
                </Button>
              </div>
            )}

            <div className="card p-5">
              <p className="text-xs text-gray-500 text-center">
                Having issues?{" "}
                <button className="text-red-500 hover:underline font-medium">
                  Contact Support
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}








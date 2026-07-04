// src/components/order/OrderTimeline.jsx
import { Check, Clock } from "lucide-react";

const STEPS = [
  { key: "PENDING",          label: "Order Placed",       desc: "We've received your order" },
  { key: "CONFIRMED",        label: "Confirmed",           desc: "Restaurant accepted your order" },
  { key: "PREPARING",        label: "Being Prepared",      desc: "Chef is cooking your food" },
  { key: "READY_FOR_PICKUP", label: "Ready for Pickup",    desc: "Order packed and ready" },
  { key: "OUT_FOR_DELIVERY", label: "Out for Delivery",    desc: "Delivery partner is on the way" },
  { key: "DELIVERED",        label: "Delivered",           desc: "Enjoy your meal! 🎉" },
];

const CANCELLED_STEPS = [
  { key: "PENDING",   label: "Order Placed",  desc: "Order was placed" },
  { key: "CANCELLED", label: "Cancelled",     desc: "Order was cancelled" },
];

const REJECTED_STEPS = [
  { key: "PENDING",   label: "Order Placed",  desc: "Order was placed" },
  { key: "REJECTED",  label: "Rejected",      desc: "Restaurant rejected the order" },
];

const OrderTimeline = ({ status }) => {
  // Choose which step list to show
  const isCancelled = status === "CANCELLED";
  const isRejected  = status === "REJECTED";

  const steps = isCancelled
    ? CANCELLED_STEPS
    : isRejected
    ? REJECTED_STEPS
    : STEPS;

  // Find active step index
  const activeIdx = steps.findIndex((s) => s.key === status);

  return (
    <div className="relative">
      {steps.map((step, idx) => {
        const isDone    = idx < activeIdx;
        const isActive  = idx === activeIdx;
        const isPending = idx > activeIdx;
        const isLast    = idx === steps.length - 1;

        const isBad = (step.key === "CANCELLED" || step.key === "REJECTED") && isActive;

        return (
          <div key={step.key} className="flex gap-4">
            {/* Line + dot column */}
            <div className="flex flex-col items-center">
              {/* Dot */}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border-2 transition-all ${
                isBad
                  ? "bg-red-500 border-red-500"
                  : isDone
                  ? "bg-primary-500 border-primary-500"
                  : isActive
                  ? "bg-primary-500 border-primary-500 ring-4 ring-primary-100"
                  : "bg-white border-gray-200"
              }`}>
                {isBad ? (
                  <span className="text-white text-xs font-bold">✕</span>
                ) : isDone ? (
                  <Check size={14} className="text-white" strokeWidth={3} />
                ) : isActive ? (
                  <div className="w-2.5 h-2.5 rounded-full bg-white" />
                ) : (
                  <Clock size={12} className="text-gray-300" />
                )}
              </div>

              {/* Connector line */}
              {!isLast && (
                <div className={`w-0.5 flex-1 my-1 min-h-[24px] ${
                  isDone ? "bg-primary-400" : "bg-gray-200"
                }`} />
              )}
            </div>

            {/* Text */}
            <div className={`pb-6 ${isLast ? "pb-0" : ""}`}>
              <p className={`text-sm font-semibold ${
                isBad
                  ? "text-red-600"
                  : isActive
                  ? "text-gray-900"
                  : isDone
                  ? "text-gray-700"
                  : "text-gray-400"
              }`}>
                {step.label}
              </p>
              <p className={`text-xs mt-0.5 ${
                isActive || isDone ? "text-gray-500" : "text-gray-300"
              }`}>
                {step.desc}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default OrderTimeline;
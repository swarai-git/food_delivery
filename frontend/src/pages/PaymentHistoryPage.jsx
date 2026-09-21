// ============================================================
// src/pages/PaymentHistoryPage.jsx
// ============================================================
// Shows user's complete payment history — all transactions
// with status, method, amount, and linked order info.
// Route: /payment-history (add to AppRoutes.jsx)
// ============================================================

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CreditCard, CheckCircle2, XCircle, Clock, ChevronRight,
  ChevronLeft, Receipt, IndianRupee,
} from "lucide-react";

import { usePaymentHistory } from "../hooks/usePayment";
import PageSpinner, { Spinner } from "../components/common/Spinner";
import EmptyState              from "../components/common/EmptyState";
import Button                  from "../components/common/Button";

// ── Status config ─────────────────────────────────────────────
const STATUS_CONFIG = {
  PAID: {
    label: "Paid",
    icon:  CheckCircle2,
    class: "bg-green-100 text-green-700",
  },
  PENDING: {
    label: "Pending",
    icon:  Clock,
    class: "bg-yellow-100 text-yellow-700",
  },
  FAILED: {
    label: "Failed",
    icon:  XCircle,
    class: "bg-red-100 text-red-700",
  },
  REFUNDED: {
    label: "Refunded",
    icon:  Receipt,
    class: "bg-purple-100 text-purple-700",
  },
};

// ── Method label ──────────────────────────────────────────────
const METHOD_LABEL = {
  ONLINE:           "Online Payment",
  CASH_ON_DELIVERY: "Cash on Delivery",
};

// ── Single payment card ───────────────────────────────────────
const PaymentCard = ({ payment }) => {
  const navigate = useNavigate();
  const status   = STATUS_CONFIG[payment.status] ?? STATUS_CONFIG.PENDING;
  const Icon     = status.icon;

  const previewItems = payment.order?.orderItems?.slice(0, 2) ?? [];
  const moreCount    = (payment.order?.orderItems?.length ?? 0) - 2;

  return (
    <div
      className="card p-5 cursor-pointer hover:shadow-md transition-all"
      onClick={() => navigate(`/orders/${payment.order?.id}`)}
    >
      <div className="flex items-start justify-between gap-4">
        {/* Left: icon + amounts */}
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
            <CreditCard className="w-5 h-5 text-gray-500" />
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-sm">
              {payment.order?.restaurant?.name ?? "Restaurant"}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              {METHOD_LABEL[payment.method] ?? payment.method}
            </p>
            {previewItems.length > 0 && (
              <p className="text-xs text-gray-400 mt-1">
                {previewItems.map((i) => `${i.quantity}× ${i.itemName}`).join(", ")}
                {moreCount > 0 && ` +${moreCount} more`}
              </p>
            )}
          </div>
        </div>

        {/* Right: amount + status + date */}
        <div className="text-right flex-shrink-0">
          <p className="font-bold text-gray-900 flex items-center justify-end gap-0.5">
            <IndianRupee className="w-3.5 h-3.5" />
            {payment.amount.toFixed(0)}
          </p>
          <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full mt-1 ${status.class}`}>
            <Icon className="w-3 h-3" />
            {status.label}
          </span>
          <p className="text-xs text-gray-400 mt-1.5">
            {new Date(payment.createdAt).toLocaleDateString("en-IN", {
              day: "2-digit", month: "short", year: "numeric",
            })}
          </p>
        </div>
      </div>

      {/* Payment ID for PAID transactions */}
      {payment.gatewayPaymentId && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <p className="text-xs text-gray-400 font-mono truncate">
            Txn: {payment.gatewayPaymentId}
          </p>
        </div>
      )}

      {/* Failure reason */}
      {payment.failureReason && payment.status === "FAILED" && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <p className="text-xs text-red-500">
            ⚠ {payment.failureReason}
          </p>
        </div>
      )}

      {/* View order CTA */}
      <div className="mt-3 flex items-center justify-end text-xs text-gray-400 hover:text-red-500 transition-colors">
        View order <ChevronRight className="w-3 h-3 ml-0.5" />
      </div>
    </div>
  );
};

// ── Summary stats ─────────────────────────────────────────────
const SummaryStats = ({ payments }) => {
  const paid   = payments.filter((p) => p.status === "PAID");
  const total  = paid.reduce((sum, p) => sum + p.amount, 0);
  const failed = payments.filter((p) => p.status === "FAILED").length;

  return (
    <div className="grid grid-cols-3 gap-3 mb-6">
      {[
        { label: "Total Spent",   value: `₹${total.toFixed(0)}`, sub: `${paid.length} successful` },
        { label: "Transactions",  value: payments.length,          sub: "all time"                 },
        { label: "Failed",        value: failed,                   sub: "transactions"             },
      ].map((s) => (
        <div key={s.label} className="card p-4 text-center">
          <p className="text-xl font-bold text-gray-900">{s.value}</p>
          <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          <p className="text-xs text-gray-400">{s.sub}</p>
        </div>
      ))}
    </div>
  );
};

// ── Main page ─────────────────────────────────────────────────
export default function PaymentHistoryPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isFetching } = usePaymentHistory({ page, limit: 10 });

  if (isLoading) return <PageSpinner />;

  const payments   = data?.payments ?? [];
  const pagination = data?.pagination;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
            <Receipt className="w-5 h-5 text-red-500" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Payment History</h1>
            <p className="text-sm text-gray-500">All your past transactions</p>
          </div>
        </div>

        {payments.length === 0 ? (
          <EmptyState
            icon={CreditCard}
            title="No payments yet"
            description="Your transaction history will appear here after your first order."
            action={<Button onClick={() => window.history.back()}>Go Back</Button>}
          />
        ) : (
          <>
            <SummaryStats payments={payments} />

            <div className="space-y-3">
              {payments.map((payment) => (
                <PaymentCard key={payment.id} payment={payment} />
              ))}
            </div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-between mt-6">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => p - 1)}
                  disabled={!pagination.hasPrev || isFetching}
                >
                  <ChevronLeft className="w-4 h-4 mr-1" /> Previous
                </Button>

                <span className="text-sm text-gray-500">
                  Page {pagination.page} of {pagination.totalPages}
                </span>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => p + 1)}
                  disabled={!pagination.hasNext || isFetching}
                >
                  {isFetching ? <Spinner size="sm" /> : <>Next <ChevronRight className="w-4 h-4 ml-1" /></>}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

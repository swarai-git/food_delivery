// src/pages/admin/AdminOrders.jsx
import { useState } from "react";
import { ShoppingBag, UserPlus } from "lucide-react";
import AdminLayout       from "../../components/layout/AdminLayout";
import OrderStatusBadge  from "../../components/order/OrderStatusBadge";
import AssignAgentModal  from "../../components/admin/AssignAgentModal";
import { PageSpinner }   from "../../components/common/Spinner";
import EmptyState        from "../../components/common/EmptyState";
import Button            from "../../components/common/Button";
import { useAdminOrders } from "../../hooks/useAdmin";
import { formatCurrency, formatDate } from "../../utils/format";

const STATUSES = [
  "", "PENDING", "CONFIRMED", "PREPARING",
  "READY_FOR_PICKUP", "OUT_FOR_DELIVERY",
  "DELIVERED", "CANCELLED", "REJECTED",
];

// Orders that can have an agent assigned
const ASSIGNABLE_STATUSES = ["CONFIRMED", "PREPARING", "READY_FOR_PICKUP"];

const AdminOrders = () => {
  const [statusFilter, setStatusFilter] = useState("");
  const [from,         setFrom]         = useState("");
  const [to,           setTo]           = useState("");
  const [page,         setPage]         = useState(1);

  // ── Agent assignment modal state ──────────────────────────
  const [assigningOrderId, setAssigningOrderId] = useState(null);

  const { data, isLoading } = useAdminOrders({
    status: statusFilter || undefined,
    from:   from         || undefined,
    to:     to           || undefined,
    page,
    limit: 20,
  });

  const orders     = data?.orders     || [];
  const pagination = data?.pagination;

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-black text-gray-900">All Orders</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {pagination?.total?.toLocaleString() || 0} total orders
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-card p-4 flex flex-wrap gap-3 items-end">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 bg-white min-w-[160px]"
            >
              <option value="">All Statuses</option>
              {STATUSES.filter(Boolean).map((s) => (
                <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">From</label>
            <input
              type="date"
              value={from}
              onChange={(e) => { setFrom(e.target.value); setPage(1); }}
              className="px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">To</label>
            <input
              type="date"
              value={to}
              onChange={(e) => { setTo(e.target.value); setPage(1); }}
              className="px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400"
            />
          </div>

          {(statusFilter || from || to) && (
            <button
              onClick={() => { setStatusFilter(""); setFrom(""); setTo(""); setPage(1); }}
              className="text-sm text-primary-500 font-semibold hover:underline self-end pb-2"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Table */}
        {isLoading ? <PageSpinner /> :
          orders.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              title="No orders found"
              description="Try adjusting filters."
            />
          ) : (
            <div className="bg-white rounded-2xl shadow-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      {["Order ID", "Customer", "Restaurant", "Items", "Amount", "Payment", "Status", "Date", "Action"].map((h) => (
                        <th key={h} className="px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr
                        key={order.id}
                        className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                      >
                        {/* Order ID */}
                        <td className="px-4 py-3">
                          <p className="font-mono text-xs font-bold text-gray-700">
                            #{order.id.slice(0, 8).toUpperCase()}
                          </p>
                        </td>

                        {/* Customer */}
                        <td className="px-4 py-3">
                          <p className="text-sm font-medium text-gray-900 whitespace-nowrap">
                            {order.user?.name}
                          </p>
                          <p className="text-xs text-gray-400">{order.user?.email}</p>
                        </td>

                        {/* Restaurant */}
                        <td className="px-4 py-3 text-sm text-gray-700 whitespace-nowrap">
                          {order.restaurant?.name}
                        </td>

                        {/* Items */}
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {order._count?.orderItems || 0} items
                        </td>

                        {/* Amount */}
                        <td className="px-4 py-3 text-sm font-bold text-gray-900 whitespace-nowrap">
                          {formatCurrency(order.totalAmount)}
                        </td>

                        {/* Payment */}
                        <td className="px-4 py-3">
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${
                            order.payment?.status === "PAID"
                              ? "bg-green-100 text-green-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}>
                            {order.payment?.method === "CASH_ON_DELIVERY" ? "COD" : "Online"}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="px-4 py-3">
                          <OrderStatusBadge status={order.status} size="sm" />
                        </td>

                        {/* Date */}
                        <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">
                          {formatDate(order.createdAt)}
                        </td>

                        {/* ── Assign Agent Action ───────── */}
                        <td className="px-4 py-3">
                          {ASSIGNABLE_STATUSES.includes(order.status) && !order.deliveryAgentId ? (
                            <button
                              onClick={() => setAssigningOrderId(order.id)}
                              className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
                            >
                              <UserPlus className="w-3.5 h-3.5" />
                              Assign Agent
                            </button>
                          ) : order.deliveryAgentId ? (
                            <span className="text-xs text-green-600 font-semibold bg-green-50 px-3 py-1.5 rounded-lg whitespace-nowrap">
                              ✓ Agent Assigned
                            </span>
                          ) : (
                            <span className="text-xs text-gray-300">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )
        }

        {/* Pagination */}
        {pagination?.totalPages > 1 && (
          <div className="flex justify-center gap-3">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <span className="text-sm text-gray-500 self-center">
              Page {page} of {pagination.totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page === pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </div>

      {/* ── Assign Agent Modal ──────────────────────────────── */}
      {assigningOrderId && (
        <AssignAgentModal
          orderId={assigningOrderId}
          onClose={() => setAssigningOrderId(null)}
        />
      )}
    </AdminLayout>
  );
};

export default AdminOrders;
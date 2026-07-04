// src/pages/OrdersPage.jsx
import { useState } from "react";
import { Package } from "lucide-react";
import MainLayout from "../components/layout/MainLayout";
import OrderCard from "../components/order/OrderCard";
import EmptyState from "../components/common/EmptyState";
import Button from "../components/common/Button";
import { OrderCardSkeleton } from "../components/common/Skeleton";
import { useOrders } from "../hooks/useOrders";
import { useNavigate } from "react-router-dom";

const STATUS_FILTERS = [
  { label: "All Orders",   value: "" },
  { label: "Active",       value: "CONFIRMED" },
  { label: "Preparing",    value: "PREPARING" },
  { label: "Delivered",    value: "DELIVERED" },
  { label: "Cancelled",    value: "CANCELLED" },
];

const OrdersPage = () => {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useOrders({
    status: statusFilter || undefined,
    page,
    limit: 10,
  });

  const orders = data?.orders || [];
  const pagination = data?.pagination;

  return (
    <MainLayout>
      <div className="max-w-3xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-black text-gray-900 mb-6">My Orders</h1>

        {/* Status filter tabs */}
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2 mb-6">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => { setStatusFilter(f.value); setPage(1); }}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-semibold border transition-all ${
                statusFilter === f.value
                  ? "bg-primary-500 text-white border-primary-500"
                  : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => <OrderCardSkeleton key={i} />)}
          </div>
        ) : orders.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No orders found"
            description={
              statusFilter
                ? "No orders with this status yet."
                : "You haven't placed any orders yet. Start ordering!"
            }
            action={
              <Button onClick={() => navigate("/")}>Browse Restaurants</Button>
            }
          />
        ) : (
          <>
            <div className="space-y-3">
              {orders.map((order) => (
                <OrderCard key={order.id} order={order} />
              ))}
            </div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 mt-8">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <span className="text-sm text-gray-500">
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
          </>
        )}
      </div>
    </MainLayout>
  );
};

export default OrdersPage;
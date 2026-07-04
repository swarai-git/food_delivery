// src/pages/admin/AdminDashboard.jsx
import {
  Users, UtensilsCrossed, ShoppingBag,
  IndianRupee, Clock, CheckCircle,
  XCircle, TrendingUp,
} from "lucide-react";
import AdminLayout from "../../components/layout/AdminLayout";
import StatCard from "../../components/admin/StatCard";
import OrderStatusBadge from "../../components/order/OrderStatusBadge";
import { StatCardSkeleton } from "../../components/common/Skeleton";
import { useAdminStats } from "../../hooks/useAdmin";
import { useAdminSocket } from "../../hooks/useSocket";
import { formatCurrency, formatDate } from "../../utils/format";

const AdminDashboard = () => {
  const { data: stats, isLoading } = useAdminStats();

  // Live socket — auto-refreshes stats when orders come in
  useAdminSocket();

  if (isLoading) return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <div className="h-7 w-36 bg-gray-200 rounded-lg animate-pulse" />
          <div className="h-4 w-28 bg-gray-100 rounded mt-1 animate-pulse" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)}
        </div>
      </div>
    </AdminLayout>
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">Platform overview</p>
        </div>

        {/* ── Stats grid ─────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Users"
            value={stats?.users?.total?.toLocaleString() || 0}
            sub={`${stats?.users?.active} active`}
            icon={Users}
            color="blue"
          />
          <StatCard
            label="Restaurants"
            value={stats?.restaurants?.approved || 0}
            sub={`${stats?.restaurants?.pending} pending approval`}
            icon={UtensilsCrossed}
            color="purple"
          />
          <StatCard
            label="Total Orders"
            value={stats?.orders?.total?.toLocaleString() || 0}
            sub={`${stats?.orders?.completionRate} completion rate`}
            icon={ShoppingBag}
            color="orange"
          />
          <StatCard
            label="Revenue"
            value={formatCurrency(stats?.revenue?.total || 0)}
            sub={`Avg ${formatCurrency(stats?.revenue?.averageOrderValue || 0)} / order`}
            icon={IndianRupee}
            color="green"
          />
        </div>

        {/* ── Secondary stats ────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl shadow-card p-5">
            <p className="text-sm font-bold text-gray-500 mb-3 uppercase tracking-wide">
              Order Breakdown
            </p>
            <div className="space-y-3">
              {[
                { label: "Delivered",  value: stats?.orders?.delivered,  icon: CheckCircle, color: "text-green-500" },
                { label: "Cancelled",  value: stats?.orders?.cancelled,  icon: XCircle,     color: "text-red-400"   },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <item.icon size={15} className={item.color} />
                    {item.label}
                  </div>
                  <span className="font-bold text-gray-900">{item.value?.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-card p-5">
            <p className="text-sm font-bold text-gray-500 mb-3 uppercase tracking-wide">
              Users by Role
            </p>
            <div className="space-y-3">
              {stats?.users?.byRole &&
                Object.entries(stats.users.byRole).map(([role, count]) => (
                  <div key={role} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">
                      {role.replace("_", " ")}
                    </span>
                    <span className="font-bold text-gray-900">{count}</span>
                  </div>
                ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-card p-5">
            <p className="text-sm font-bold text-gray-500 mb-3 uppercase tracking-wide">
              Restaurant Status
            </p>
            <div className="space-y-3">
              {[
                { label: "Approved",    value: stats?.restaurants?.approved, color: "text-green-500" },
                { label: "Pending",     value: stats?.restaurants?.pending,  color: "text-yellow-500" },
                { label: "Total",       value: stats?.restaurants?.total,    color: "text-gray-700" },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <span className={`text-sm font-medium ${item.color}`}>{item.label}</span>
                  <span className="font-bold text-gray-900">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Top restaurants ────────────────────────────── */}
        {stats?.topRestaurants?.length > 0 && (
          <div className="bg-white rounded-2xl shadow-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp size={16} className="text-primary-500" />
              <p className="font-bold text-gray-900">Top Restaurants by Orders</p>
            </div>
            <div className="space-y-3">
              {stats.topRestaurants.map((r, idx) => (
                <div key={r.id} className="flex items-center gap-4">
                  <span className="w-6 text-center font-black text-gray-300 text-sm">
                    {idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 text-sm">{r.name}</p>
                    <p className="text-xs text-gray-500">{r.city}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900 text-sm">
                      {r._count?.orders} orders
                    </p>
                    <p className="text-xs text-gray-400">⭐ {r.rating}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Recent orders ──────────────────────────────── */}
        {stats?.recentOrders?.length > 0 && (
          <div className="bg-white rounded-2xl shadow-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Clock size={16} className="text-primary-500" />
              <p className="font-bold text-gray-900">Recent Orders</p>
            </div>
            <div className="space-y-3">
              {stats.recentOrders.map((order) => (
                <div key={order.id} className="flex items-center gap-4 py-2 border-b border-gray-100 last:border-0">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">
                      {order.user?.name}
                      <span className="text-gray-400 font-normal"> → </span>
                      {order.restaurant?.name}
                    </p>
                    <p className="text-xs text-gray-400">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="text-right flex items-center gap-3">
                    <span className="font-bold text-sm text-gray-900">
                      {formatCurrency(order.totalAmount)}
                    </span>
                    <OrderStatusBadge status={order.status} size="sm" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
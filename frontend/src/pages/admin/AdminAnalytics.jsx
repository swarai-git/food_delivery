import { useState } from "react";
import { useAdminAnalytics } from "../../hooks/useAdmin";
import AdminLayout from "../../components/layout/AdminLayout";
import StatCard from "../../components/admin/StatCard";
import { ShoppingCart, CreditCard, Truck, Activity } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { format } from "date-fns";

const AdminAnalytics = () => {
  const [range, setRange] = useState("7d");
  const { data: analytics, isLoading, error } = useAdminAnalytics(range);

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex h-64 items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-primary-500" />
        </div>
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout>
        <div className="rounded-lg bg-red-50 p-4 text-red-600">
          Failed to load analytics. Please try again.
        </div>
      </AdminLayout>
    );
  }

  const { metrics, trends, recentEvents } = analytics;

  // Re-format trend dates for cleaner display
  const formattedTrends = trends.map((t) => ({
    ...t,
    displayDate: format(new Date(t.date), "MMM dd"),
  }));

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-black text-gray-900">Analytics</h1>
            <p className="mt-0.5 text-sm text-gray-500">
              Platform event metrics and funnel
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-600">Range:</span>
            <select
              value={range}
              onChange={(e) => setRange(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            >
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
          </div>
        </div>

        {/* ── Funnel Metrics ───────────────────────────── */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            label="Orders Placed"
            value={metrics.totalOrdersPlaced.toLocaleString()}
            icon={ShoppingCart}
            color="blue"
          />
          <StatCard
            label="Payments"
            value={metrics.paymentsCompleted.toLocaleString()}
            icon={CreditCard}
            color="green"
          />
          <StatCard
            label="Delivered"
            value={metrics.ordersDelivered.toLocaleString()}
            icon={Truck}
            color="purple"
          />
          <StatCard
            label="Payment Conv."
            value={`${metrics.paymentConversionPercentage}%`}
            icon={Activity}
            color="orange"
          />
          <StatCard
            label="Delivery Rate"
            value={`${metrics.deliveryCompletionPercentage}%`}
            icon={Activity}
            color="teal"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* ── Trends Chart ───────────────────────────── */}
          <div className="col-span-1 rounded-2xl bg-white p-5 shadow-card lg:col-span-2">
            <h3 className="mb-6 font-bold text-gray-900">Conversion Trend</h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={formattedTrends}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="displayDate" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#6b7280" }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#6b7280" }} dx={-10} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: '20px' }}/>
                  <Line
                    type="monotone"
                    name="Placed"
                    dataKey="placed"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    dot={{ r: 4, strokeWidth: 2 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    type="monotone"
                    name="Paid"
                    dataKey="paid"
                    stroke="#10b981"
                    strokeWidth={3}
                    dot={{ r: 4, strokeWidth: 2 }}
                  />
                  <Line
                    type="monotone"
                    name="Delivered"
                    dataKey="delivered"
                    stroke="#8b5cf6"
                    strokeWidth={3}
                    dot={{ r: 4, strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* ── Recent Events Firehose ─────────────────── */}
          <div className="col-span-1 rounded-2xl bg-white p-5 shadow-card">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-bold text-gray-900">Recent Activity Log</h3>
              <span className="rounded-full bg-primary-50 px-2 py-0.5 text-xs font-medium text-primary-700">
                Live
              </span>
            </div>
            
            <div className="h-[300px] overflow-y-auto pr-2 custom-scrollbar">
              {recentEvents.length === 0 ? (
                <div className="flex h-full items-center justify-center text-sm text-gray-500">
                  No recent events.
                </div>
              ) : (
                <div className="space-y-4">
                  {recentEvents.map((evt) => (
                    <div key={evt.id} className="border-l-2 border-primary-200 pl-3">
                      <p className="text-xs font-semibold text-gray-900">
                        {evt.routingKey}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {format(new Date(evt.createdAt), "MMM dd, HH:mm:ss")}
                      </p>
                      <div className="mt-1.5 rounded bg-gray-50 p-2 text-[10px] font-mono text-gray-600 overflow-x-hidden text-ellipsis whitespace-nowrap">
                        {JSON.stringify(evt.payload?.data || {})}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminAnalytics;

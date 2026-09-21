import { useState, useEffect } from "react";
import { useMyRestaurants, useOwnerAnalytics } from "../../hooks/useRestaurants";
import MainLayout from "../../components/layout/MainLayout";
import StatCard from "../../components/admin/StatCard";
import { PageSpinner } from "../../components/common/Spinner";
import { ShoppingCart, CreditCard, Truck, Activity, Store } from "lucide-react";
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

const OwnerAnalytics = () => {
  const { data: restaurants, isLoading: isLoadingRestaurants } = useMyRestaurants();
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [range, setRange] = useState("7d");

  useEffect(() => {
    if (restaurants && restaurants.length > 0 && !selectedRestaurant) {
      setSelectedRestaurant(restaurants[0].id);
    }
  }, [restaurants, selectedRestaurant]);

  const { data: analytics, isLoading: isLoadingAnalytics, error } = useOwnerAnalytics(selectedRestaurant, range);

  if (isLoadingRestaurants) {
    return (
      <MainLayout>
        <PageSpinner />
      </MainLayout>
    );
  }

  if (!restaurants || restaurants.length === 0) {
    return (
      <MainLayout>
        <div className="text-center py-16 max-w-6xl mx-auto px-4">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Store className="w-10 h-10 text-gray-400" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">No Restaurant Yet</h2>
          <p className="text-gray-500 mb-6 max-w-sm mx-auto">
            You don't have a restaurant set up.
          </p>
        </div>
      </MainLayout>
    );
  }

  const isLoading = isLoadingAnalytics || !selectedRestaurant;

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-2xl font-black text-gray-900">Restaurant Analytics</h1>
            <p className="mt-0.5 text-sm text-gray-500">
              Track your orders and revenue performance
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {restaurants.length > 1 && (
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-600">Restaurant:</span>
                <select
                  value={selectedRestaurant || ""}
                  onChange={(e) => setSelectedRestaurant(e.target.value)}
                  className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                >
                  {restaurants.map(r => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>
            )}
            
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
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 p-4 text-red-600 mb-6">
            Failed to load analytics. Please try again.
          </div>
        )}

        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-primary-500" />
          </div>
        ) : analytics ? (
          <>
            {/* ── Funnel Metrics ───────────────────────────── */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <StatCard
                label="Orders Placed"
                value={analytics.metrics.totalOrdersPlaced.toLocaleString()}
                icon={ShoppingCart}
                color="blue"
              />
              <StatCard
                label="Payments"
                value={analytics.metrics.paymentsCompleted.toLocaleString()}
                icon={CreditCard}
                color="green"
              />
              <StatCard
                label="Delivered"
                value={analytics.metrics.ordersDelivered.toLocaleString()}
                icon={Truck}
                color="purple"
              />
              <StatCard
                label="Payment Conv."
                value={`${analytics.metrics.paymentConversionPercentage}%`}
                icon={Activity}
                color="orange"
              />
              <StatCard
                label="Delivery Rate"
                value={`${analytics.metrics.deliveryCompletionPercentage}%`}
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
                    <LineChart data={analytics.trends.map(t => ({...t, displayDate: format(new Date(t.date), "MMM dd")}))}>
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
                  {analytics.recentEvents.length === 0 ? (
                    <div className="flex h-full items-center justify-center text-sm text-gray-500">
                      No recent events for this period.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {analytics.recentEvents.map((evt) => (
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
          </>
        ) : null}
      </div>
    </MainLayout>
  );
};

export default OwnerAnalytics;

// src/pages/owner/OwnerDashboard.jsx
import { useState } from "react";
import { Plus, UtensilsCrossed, ShoppingBag, RefreshCw, Wifi } from "lucide-react";
import MainLayout from "../../components/layout/MainLayout";
import RestaurantStatusCard from "../../components/owner/RestaurantStatusCard";
import OwnerOrderCard from "../../components/owner/OwnerOrderCard";
import Button from "../../components/common/Button";
import EmptyState from "../../components/common/EmptyState";
import { PageSpinner } from "../../components/common/Spinner";
import { useMyRestaurants } from "../../hooks/useRestaurants";
import { useRestaurantOrders } from "../../hooks/useOwnerOrders";
import { useOwnerSocket } from "../../hooks/useSocket";
import { useQueryClient } from "@tanstack/react-query";

const ORDER_FILTERS = [
  { label: "Active",    value: "PENDING"   },
  { label: "Confirmed", value: "CONFIRMED" },
  { label: "Preparing", value: "PREPARING" },
  { label: "Delivered", value: "DELIVERED" },
  { label: "All",       value: ""          },
];

// ── Orders panel for one restaurant ──────────────────────────
const OrdersPanel = ({ restaurantId }) => {
  const [statusFilter, setStatusFilter] = useState("PENDING");
  const queryClient = useQueryClient();

  const { data, isLoading, isFetching } = useRestaurantOrders(restaurantId, {
    status: statusFilter || undefined,
    limit: 20,
  });

  // Live socket — new orders ping and refresh the list
  useOwnerSocket();

  const orders = data?.orders || [];

  return (
    <div>
      {/* Filter strip */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-2 overflow-x-auto scrollbar-hide">
          {ORDER_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setStatusFilter(f.value)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                statusFilter === f.value
                  ? "bg-primary-500 text-white border-primary-500"
                  : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <button
          onClick={() => queryClient.invalidateQueries({ queryKey: ["restaurantOrders"] })}
          className="p-1.5 text-gray-400 hover:text-primary-500 hover:bg-primary-50 rounded-lg transition-colors"
        >
          <RefreshCw size={15} className={isFetching ? "animate-spin" : ""} />
        </button>
      </div>

      {isLoading ? (
        <PageSpinner />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No orders"
          description={statusFilter ? `No ${statusFilter.toLowerCase()} orders right now.` : "No orders yet."}
        />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <OwnerOrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
};

// ── Main ─────────────────────────────────────────────────────
const OwnerDashboard = () => {
  const { data: restaurants, isLoading } = useMyRestaurants();
  const [selectedRestaurantId, setSelectedRestaurantId] = useState(null);
  const [activeTab, setActiveTab] = useState("restaurants");

  const activeRestaurant = restaurants?.find((r) => r.id === selectedRestaurantId) || restaurants?.[0];

  if (isLoading) return <MainLayout><PageSpinner /></MainLayout>;

  return (
    <MainLayout>
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-black text-gray-900">Owner Dashboard</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {restaurants?.length || 0} restaurant{restaurants?.length !== 1 ? "s" : ""} managed
            </p>
          </div>
          <Button variant="primary" size="sm">
            <Plus size={14} /> Add Restaurant
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6 w-fit">
          {[
            { key: "restaurants", label: "My Restaurants", icon: UtensilsCrossed },
            { key: "orders",      label: "Live Orders",    icon: ShoppingBag,  live: true },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  activeTab === tab.key
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <Icon size={15} />
                {tab.label}
                {tab.live && (
                  <span className="flex items-center gap-0.5 text-[10px] font-bold text-green-600 bg-green-50 px-1.5 py-0.5 rounded-full">
                    <Wifi size={9} className="animate-pulse" /> Live
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* ── Restaurants tab ──────────────────────────── */}
        {activeTab === "restaurants" && (
          <>
            {!restaurants || restaurants.length === 0 ? (
              <EmptyState
                icon={UtensilsCrossed}
                title="No restaurants yet"
                description="Add your first restaurant to start receiving orders."
                action={<Button variant="primary"><Plus size={14} /> Add Restaurant</Button>}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {restaurants.map((r) => (
                  <RestaurantStatusCard key={r.id} restaurant={r} />
                ))}
              </div>
            )}
          </>
        )}

        {/* ── Orders tab ───────────────────────────────── */}
        {activeTab === "orders" && (
          <div>
            {/* Restaurant selector if multiple */}
            {restaurants && restaurants.length > 1 && (
              <div className="flex gap-2 overflow-x-auto scrollbar-hide mb-5">
                {restaurants.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setSelectedRestaurantId(r.id)}
                    className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${
                      activeRestaurant?.id === r.id
                        ? "bg-primary-500 text-white border-primary-500"
                        : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    {r.name}
                  </button>
                ))}
              </div>
            )}

            {activeRestaurant ? (
              <OrdersPanel restaurantId={activeRestaurant.id} />
            ) : (
              <EmptyState
                icon={ShoppingBag}
                title="No restaurants"
                description="Add a restaurant first to manage orders."
              />
            )}
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default OwnerDashboard;
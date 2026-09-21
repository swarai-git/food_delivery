// ============================================================
// src/pages/owner/OwnerDashboard.jsx
// ============================================================

import { Link }             from "react-router-dom";
import {
  Plus, Store, UtensilsCrossed, ShoppingBag,
  TrendingUp, Bell,
} from "lucide-react";
import MainLayout           from "../../components/layout/MainLayout";
import RestaurantStatusCard from "../../components/owner/RestaurantStatusCard";
import Button               from "../../components/common/Button";
import { PageSpinner }      from "../../components/common/Spinner";
import { useMyRestaurants } from "../../hooks/useRestaurants";
import { usePendingOrdersCount } from "../../hooks/useOrders"; // ← NEW

const OwnerDashboard = () => {
  const { data: restaurants, isLoading } = useMyRestaurants();
  const { data: pendingCount = 0 }       = usePendingOrdersCount(); // ← NEW

  if (isLoading) {
    return (
      <MainLayout>
        <PageSpinner />
      </MainLayout>
    );
  }

  const hasRestaurants = restaurants && restaurants.length > 0;

  return (
    <MainLayout>
      <div className="max-w-6xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-black text-gray-900">Owner Dashboard</h1>
            <p className="text-sm text-gray-500 mt-1">
              Manage your restaurants and track orders
            </p>
          </div>
        </div>

        {/* ── NEW ORDER ALERT ─────────────────────────────── */}
        {pendingCount > 0 && (
          <Link to="/owner/orders">
            <div className="bg-red-500 text-white rounded-2xl p-4 flex items-center justify-between mb-6 hover:bg-red-600 transition-colors cursor-pointer">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 animate-bounce" />
                <p className="font-bold">
                  🔔 {pendingCount} new order{pendingCount > 1 ? "s" : ""} waiting for your response!
                </p>
              </div>
              <span className="text-sm font-semibold bg-white/20 px-3 py-1.5 rounded-lg whitespace-nowrap">
                View Orders →
              </span>
            </div>
          </Link>
        )}

        {/* ── QUICK ACTION CARDS ───────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">

          {/* Manage Orders — NEW */}
          <Link to="/owner/orders">
            <div className="card p-5 hover:shadow-card-hover transition-all cursor-pointer group">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center group-hover:bg-red-200 transition-colors">
                  <ShoppingBag className="w-6 h-6 text-red-500" />
                </div>
                {pendingCount > 0 && (
                  <span className="bg-red-500 text-white text-xs font-black px-2.5 py-1 rounded-full animate-pulse">
                    {pendingCount} NEW
                  </span>
                )}
              </div>
              <h3 className="font-bold text-gray-900">Manage Orders</h3>
              <p className="text-sm text-gray-500 mt-0.5">
                Accept, prepare and track live orders
              </p>
            </div>
          </Link>

          {/* Manage Menu */}
          {hasRestaurants && (
            <Link to={`/owner/restaurants/${restaurants[0].id}/menu`}>
              <div className="card p-5 hover:shadow-card-hover transition-all cursor-pointer group">
                <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mb-3 group-hover:bg-orange-200 transition-colors">
                  <UtensilsCrossed className="w-6 h-6 text-orange-500" />
                </div>
                <h3 className="font-bold text-gray-900">Manage Menu</h3>
                <p className="text-sm text-gray-500 mt-0.5">
                  Add, edit or remove menu items
                </p>
              </div>
            </Link>
          )}

          {/* Analytics */}
          <Link to="/owner/analytics">
            <div className="card p-5 hover:shadow-card-hover transition-all cursor-pointer group">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-3 group-hover:bg-blue-200 transition-colors">
                <TrendingUp className="w-6 h-6 text-blue-500" />
              </div>
              <h3 className="font-bold text-gray-900">Analytics</h3>
              <p className="text-sm text-gray-500 mt-0.5">View your performance</p>
            </div>
          </Link>
        </div>

        {/* ── YOUR RESTAURANTS ─────────────────────────────── */}
        {!hasRestaurants ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Store className="w-10 h-10 text-gray-400" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">No Restaurant Yet</h2>
            <p className="text-gray-500 mb-6 max-w-sm mx-auto">
              You don't have a restaurant set up. Contact the admin to get started.
            </p>
          </div>
        ) : (
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4">Your Restaurants</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {restaurants.map((restaurant) => (
                <RestaurantStatusCard key={restaurant.id} restaurant={restaurant} />
              ))}
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default OwnerDashboard;
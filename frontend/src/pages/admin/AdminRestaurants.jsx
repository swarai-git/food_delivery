// src/pages/admin/AdminRestaurants.jsx
import { useState } from "react";
import { CheckCircle, XCircle, Clock, UtensilsCrossed, Search } from "lucide-react";
import AdminLayout from "../../components/layout/AdminLayout";
import { PageSpinner } from "../../components/common/Spinner";
import EmptyState from "../../components/common/EmptyState";
import Button from "../../components/common/Button";
import {
  useAdminRestaurants,
  useAdminPendingRestaurants,
  useApproveRestaurant,
} from "../../hooks/useAdmin";
import { formatDate } from "../../utils/format";

// ── Pending approval card ─────────────────────────────────────
const PendingCard = ({ restaurant, onApprove, onReject, loading }) => (
  <div className="bg-white rounded-2xl shadow-card p-5">
    <div className="flex items-start justify-between gap-4 mb-3">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 bg-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
          <span className="font-black text-primary-600 text-lg">
            {restaurant.name[0]}
          </span>
        </div>
        <div>
          <p className="font-bold text-gray-900">{restaurant.name}</p>
          <p className="text-xs text-gray-500">{restaurant.cuisineType}</p>
        </div>
      </div>
      <span className="text-xs font-bold bg-yellow-100 text-yellow-700 px-2.5 py-1 rounded-full flex-shrink-0">
        ⏳ Pending
      </span>
    </div>

    <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 mb-4">
      <span>📍 {restaurant.city}, {restaurant.pincode}</span>
      <span>🍕 {restaurant._count?.menuItems || 0} menu items</span>
      <span>👤 {restaurant.owner?.name}</span>
      <span>📧 {restaurant.owner?.email}</span>
    </div>

    <div className="flex gap-2">
      <button
        onClick={() => onReject(restaurant.id)}
        disabled={loading}
        className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border border-red-200 text-red-500 hover:bg-red-50 text-sm font-semibold transition-colors disabled:opacity-50"
      >
        <XCircle size={14} /> Reject
      </button>
      <button
        onClick={() => onApprove(restaurant.id)}
        disabled={loading}
        className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-green-500 hover:bg-green-600 text-white text-sm font-semibold transition-colors disabled:opacity-50"
      >
        <CheckCircle size={14} /> Approve
      </button>
    </div>
  </div>
);

// ── All restaurants table row ─────────────────────────────────
const RestaurantRow = ({ restaurant, onToggle, loading }) => (
  <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
    <td className="px-4 py-3">
      <div>
        <p className="font-semibold text-gray-900 text-sm">{restaurant.name}</p>
        <p className="text-xs text-gray-400">{restaurant.cuisineType}</p>
      </div>
    </td>
    <td className="px-4 py-3 text-sm text-gray-600">{restaurant.city}</td>
    <td className="px-4 py-3">
      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
        restaurant.isApproved
          ? "bg-green-100 text-green-700"
          : "bg-yellow-100 text-yellow-700"
      }`}>
        {restaurant.isApproved ? "Approved" : "Pending"}
      </span>
    </td>
    <td className="px-4 py-3">
      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
        restaurant.isOpen
          ? "bg-blue-100 text-blue-700"
          : "bg-gray-100 text-gray-500"
      }`}>
        {restaurant.isOpen ? "Open" : "Closed"}
      </span>
    </td>
    <td className="px-4 py-3 text-sm text-gray-600">
      {restaurant._count?.orders || 0}
    </td>
    <td className="px-4 py-3 text-xs text-gray-400">
      {formatDate(restaurant.createdAt)}
    </td>
  </tr>
);

// ── Main ─────────────────────────────────────────────────────
const AdminRestaurants = () => {
  const [activeTab, setActiveTab] = useState("pending");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const { data: pendingData, isLoading: loadingPending } =
    useAdminPendingRestaurants({ page, limit: 12 });

  const { data: allData, isLoading: loadingAll } =
    useAdminRestaurants({ page, limit: 20 });

  const { mutate: approveAction, isPending: approving } = useApproveRestaurant();

  const handleApprove = (id) => approveAction({ id, action: "approve" });
  const handleReject  = (id) => approveAction({ id, action: "reject", reason: "Does not meet requirements." });

  const pending = pendingData?.restaurants || [];
  const all     = allData?.restaurants || [];

  // Client-side name filter for all tab
  const filteredAll = search.trim()
    ? all.filter((r) => r.name.toLowerCase().includes(search.toLowerCase()))
    : all;

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Restaurants</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {pendingData?.pagination?.total || 0} pending approval
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
          {[
            { key: "pending", label: `Pending (${pendingData?.pagination?.total || 0})` },
            { key: "all",     label: "All Restaurants" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => { setActiveTab(tab.key); setPage(1); }}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === tab.key
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── Pending tab ──────────────────────────────── */}
        {activeTab === "pending" && (
          loadingPending ? <PageSpinner /> :
          pending.length === 0 ? (
            <EmptyState
              icon={CheckCircle}
              title="All caught up!"
              description="No restaurants pending approval."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pending.map((r) => (
                <PendingCard
                  key={r.id}
                  restaurant={r}
                  onApprove={handleApprove}
                  onReject={handleReject}
                  loading={approving}
                />
              ))}
            </div>
          )
        )}

        {/* ── All tab ──────────────────────────────────── */}
        {activeTab === "all" && (
          <>
            {/* Search */}
            <div className="relative max-w-xs">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search restaurants..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl w-full focus:outline-none focus:border-primary-400"
              />
            </div>

            {loadingAll ? <PageSpinner /> : (
              <div className="bg-white rounded-2xl shadow-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-gray-100 bg-gray-50">
                        {["Restaurant", "City", "Status", "Open", "Orders", "Joined"].map((h) => (
                          <th key={h} className="px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAll.map((r) => (
                        <RestaurantRow key={r.id} restaurant={r} />
                      ))}
                    </tbody>
                  </table>
                </div>

                {filteredAll.length === 0 && (
                  <div className="py-12 text-center text-gray-400 text-sm">
                    No restaurants found.
                  </div>
                )}
              </div>
            )}

            {/* Pagination */}
            {allData?.pagination?.totalPages > 1 && (
              <div className="flex justify-center gap-3">
                <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
                <span className="text-sm text-gray-500 self-center">Page {page} of {allData.pagination.totalPages}</span>
                <Button variant="outline" size="sm" disabled={page === allData.pagination.totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
              </div>
            )}
          </>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminRestaurants;
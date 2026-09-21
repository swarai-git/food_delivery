// ============================================================
// src/pages/admin/AdminUsers.jsx
// ============================================================

import { useState } from "react";
import { UserPlus, X, Eye, EyeOff } from "lucide-react";
import AdminLayout       from "../../components/layout/AdminLayout";
import { PageSpinner }   from "../../components/common/Spinner";
import { useAdminUsers, useToggleUserStatus } from "../../hooks/useAdmin";
import { formatDate }    from "../../utils/format";
import api               from "../../api/axiosInstance";
import toast             from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";

// ── Role badge colors ─────────────────────────────────────────
const ROLE_STYLES = {
  ADMIN:              "bg-red-100 text-red-700",
  RESTAURANT_OWNER:   "bg-purple-100 text-purple-700",
  DELIVERY_PARTNER:   "bg-orange-100 text-orange-700",
  CUSTOMER:           "bg-blue-100 text-blue-700",
};

// ── Create User Modal ─────────────────────────────────────────
const CreateUserModal = ({ onClose }) => {
  const queryClient = useQueryClient();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading,    setIsLoading]    = useState(false);
  const [form, setForm] = useState({
    name:     "",
    email:    "",
    password: "",
    phone:    "",
    role:     "RESTAURANT_OWNER",
  });

  const set = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.email || !form.password || !form.phone) {
      toast.error("All fields are required.");
      return;
    }
    if (form.password.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }

    try {
      setIsLoading(true);
      await api.post("/admin/users/create", form);
      toast.success(`${form.role.replace(/_/g, " ")} account created! ✅`);
      queryClient.invalidateQueries({ queryKey: ["adminUsers"] });
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create user.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md">

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div>
            <h3 className="font-bold text-gray-900">Create User Account</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Only admin can create Owner & Agent accounts
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg">
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">

          {/* Role selector — shown first so admin picks role first */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
              Account Type *
            </label>
            <select
              value={form.role}
              onChange={set("role")}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary-400 bg-white"
            >
              <option value="RESTAURANT_OWNER">🍽️ Restaurant Owner</option>
              <option value="DELIVERY_PARTNER">🛵 Delivery Partner</option>
             
            </select>
            <p className="text-xs text-gray-400 mt-1">
              {form.role === "DELIVERY_PARTNER"
                ? "A delivery agent profile will be created automatically."
                : form.role === "RESTAURANT_OWNER"
                ? "Owner can then create and manage their restaurant."
                : "Standard customer account."}
            </p>
          </div>

          {/* Name */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
              Full Name *
            </label>
            <input
              type="text"
              placeholder="e.g. Rajesh Kumar"
              value={form.name}
              onChange={set("name")}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary-400"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
              Email Address *
            </label>
            <input
              type="email"
              placeholder="e.g. rajesh@quickbite.com"
              value={form.email}
              onChange={set("email")}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary-400"
            />
          </div>

          {/* Phone */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
              Phone Number *
            </label>
            <input
              type="tel"
              placeholder="e.g. 9876543210"
              value={form.phone}
              onChange={set("phone")}
              maxLength={10}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary-400"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
              Password *
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Min 8 characters"
                value={form.password}
                onChange={set("password")}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-10 text-sm focus:outline-none focus:border-primary-400"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Share this password securely with the user.
            </p>
          </div>

          {/* Submit */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 py-3 bg-primary-500 hover:bg-primary-600 text-white rounded-xl text-sm font-bold disabled:opacity-50 transition-colors"
            >
              {isLoading ? "Creating..." : `Create ${form.role.replace(/_/g, " ")}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ── Main page ─────────────────────────────────────────────────
const AdminUsers = () => {
  const [search,   setSearch]   = useState("");
  const [role,     setRole]     = useState("");
  const [isActive, setIsActive] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);

  const { data, isLoading } = useAdminUsers({
  search:   search   || undefined,  // don't send empty strings
  role:     role     || undefined,
  isActive: isActive || undefined,
  page:     1,
  limit:    20,
});
  const { mutate: toggleStatus, isPending } = useToggleUserStatus();

  const users = data?.users || [];

  return (
    <AdminLayout>
      <div className="space-y-5">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-gray-900">Users</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {data?.pagination?.total || 0} total users
            </p>
          </div>

          {/* ── Create User Button ── */}
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white font-bold text-sm px-4 py-2.5 rounded-xl transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            Create Account
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-card p-4 flex flex-wrap gap-3">
          <input
            type="text"
            placeholder="Search name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 min-w-[200px] px-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none bg-white"
          >
            <option value="">All Roles</option>
            <option value="CUSTOMER">Customer</option>
            <option value="RESTAURANT_OWNER">Restaurant Owner</option>
            <option value="DELIVERY_PARTNER">Delivery Partner</option>
            <option value="ADMIN">Admin</option>
          </select>
          <select
            value={isActive}
            onChange={(e) => setIsActive(e.target.value)}
            className="px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none bg-white"
          >
            <option value="">All Status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>

        {/* Users table */}
        {isLoading ? (
          <PageSpinner />
        ) : (
          <div className="bg-white rounded-2xl shadow-card overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  {["User", "Role", "Orders", "Joined", "Status", "Action"].map((h) => (
                    <th key={h} className="px-5 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">

                    {/* User */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                          <span className="text-primary-600 font-bold text-sm">
                            {user.name?.[0]?.toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 text-sm">{user.name}</p>
                          <p className="text-xs text-gray-400">{user.email}</p>
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td className="px-5 py-4">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${ROLE_STYLES[user.role] ?? "bg-gray-100 text-gray-600"}`}>
                        {user.role.replace(/_/g, " ")}
                      </span>
                    </td>

                    {/* Orders */}
                    <td className="px-5 py-4 text-sm text-gray-600">
                      {user._count?.orders ?? 0}
                    </td>

                    {/* Joined */}
                    <td className="px-5 py-4 text-sm text-gray-400">
                      {formatDate(user.createdAt)}
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        user.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}>
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="px-5 py-4">
                      {user.role !== "ADMIN" && (
                        <button
                          onClick={() => toggleStatus(user.id)}
                          disabled={isPending}
                          className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 ${
                            user.isActive
                              ? "bg-red-50 text-red-600 hover:bg-red-100"
                              : "bg-green-50 text-green-600 hover:bg-green-100"
                          }`}
                        >
                          {user.isActive ? "Deactivate" : "Activate"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {users.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-400 font-medium">No users found</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Create User Modal */}
      {showCreateModal && (
        <CreateUserModal onClose={() => setShowCreateModal(false)} />
      )}
    </AdminLayout>
  );
};

export default AdminUsers;
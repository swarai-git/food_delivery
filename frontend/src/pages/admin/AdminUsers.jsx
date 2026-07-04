// src/pages/admin/AdminUsers.jsx
import { useState } from "react";
import { Search, UserCheck, UserX, Users } from "lucide-react";
import AdminLayout from "../../components/layout/AdminLayout";
import { PageSpinner } from "../../components/common/Spinner";
import EmptyState from "../../components/common/EmptyState";
import Button from "../../components/common/Button";
import { useAdminUsers, useToggleUserStatus } from "../../hooks/useAdmin";
import { formatShortDate } from "../../utils/format";

const ROLES = ["", "CUSTOMER", "RESTAURANT_OWNER", "ADMIN"];

const ROLE_COLORS = {
  CUSTOMER:          "bg-blue-100 text-blue-700",
  RESTAURANT_OWNER:  "bg-purple-100 text-purple-700",
  ADMIN:             "bg-red-100 text-red-700",
  DELIVERY_PARTNER:  "bg-orange-100 text-orange-700",
};

const AdminUsers = () => {
  const [search,    setSearch]    = useState("");
  const [role,      setRole]      = useState("");
  const [isActive,  setIsActive]  = useState("");
  const [page,      setPage]      = useState(1);

  const { data, isLoading } = useAdminUsers({
    search: search || undefined,
    role:   role   || undefined,
    isActive: isActive || undefined,
    page,
    limit: 15,
  });

  const { mutate: toggleStatus, isPending: toggling } = useToggleUserStatus();

  const users      = data?.users || [];
  const pagination = data?.pagination;

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Users</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {pagination?.total?.toLocaleString() || 0} total users
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search name or email..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl w-full focus:outline-none focus:border-primary-400"
            />
          </div>

          {/* Role filter */}
          <select
            value={role}
            onChange={(e) => { setRole(e.target.value); setPage(1); }}
            className="px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 bg-white"
          >
            <option value="">All Roles</option>
            {ROLES.filter(Boolean).map((r) => (
              <option key={r} value={r}>{r.replace("_", " ")}</option>
            ))}
          </select>

          {/* Status filter */}
          <select
            value={isActive}
            onChange={(e) => { setIsActive(e.target.value); setPage(1); }}
            className="px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 bg-white"
          >
            <option value="">All Status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>

        {/* Table */}
        {isLoading ? <PageSpinner /> :
          users.length === 0 ? (
            <EmptyState icon={Users} title="No users found" description="Try adjusting your filters." />
          ) : (
            <div className="bg-white rounded-2xl shadow-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      {["User", "Role", "Orders", "Joined", "Status", "Action"].map((h) => (
                        <th key={h} className="px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                              <span className="text-primary-600 font-bold text-xs">
                                {user.name?.[0]?.toUpperCase()}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-gray-900 text-sm line-clamp-1">{user.name}</p>
                              <p className="text-xs text-gray-400 line-clamp-1">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${ROLE_COLORS[user.role] || "bg-gray-100 text-gray-600"}`}>
                            {user.role.replace("_", " ")}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {user._count?.orders || 0}
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">
                          {formatShortDate(user.createdAt)}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                            user.isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-600"
                          }`}>
                            {user.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {user.role !== "ADMIN" && (
                            <button
                              onClick={() => toggleStatus(user.id)}
                              disabled={toggling}
                              className={`flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 ${
                                user.isActive
                                  ? "bg-red-50 text-red-500 hover:bg-red-100"
                                  : "bg-green-50 text-green-600 hover:bg-green-100"
                              }`}
                            >
                              {user.isActive
                                ? <><UserX size={12} /> Deactivate</>
                                : <><UserCheck size={12} /> Activate</>
                              }
                            </button>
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
            <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
            <span className="text-sm text-gray-500 self-center">Page {page} of {pagination.totalPages}</span>
            <Button variant="outline" size="sm" disabled={page === pagination.totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminUsers;
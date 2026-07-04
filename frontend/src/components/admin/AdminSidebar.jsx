// src/components/admin/AdminSidebar.jsx
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, UtensilsCrossed,
  Users, ShoppingBag, LogOut,
} from "lucide-react";
import { useLogout } from "../../hooks/useAuth";

const NAV_ITEMS = [
  { to: "/admin",               label: "Dashboard",   icon: LayoutDashboard, end: true },
  { to: "/admin/restaurants",   label: "Restaurants", icon: UtensilsCrossed             },
  { to: "/admin/users",         label: "Users",       icon: Users                       },
  { to: "/admin/orders",        label: "Orders",      icon: ShoppingBag                 },
];

const AdminSidebar = () => {
  const { mutate: logout } = useLogout();

  return (
    <aside className="w-56 flex-shrink-0">
      <div className="bg-white rounded-2xl shadow-card overflow-hidden sticky top-20">
        {/* Brand */}
        <div className="px-5 py-4 border-b border-gray-100">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
            Admin Panel
          </p>
          <p className="font-black text-gray-900 mt-0.5">
            Quick<span className="text-primary-500">Bite</span>
          </p>
        </div>

        {/* Nav */}
        <nav className="py-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-5 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-primary-50 text-primary-600 border-r-2 border-primary-500"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`
                }
              >
                <Icon size={16} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="border-t border-gray-100 p-3">
          <button
            onClick={() => logout()}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 rounded-xl transition-colors font-medium"
          >
            <LogOut size={15} />
            Logout
          </button>
        </div>
      </div>
    </aside>
  );
};

export default AdminSidebar;
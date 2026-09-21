// src/components/layout/Navbar.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingCart, User, ChevronDown, LogOut, Package, MapPin, Settings, LayoutDashboard, Store } from "lucide-react";
import useAuthStore  from "../../store/authStore";
import useCartStore  from "../../store/cartStore";
import useCityStore  from "../../store/cityStore";
import { useLogout } from "../../hooks/useAuth";
import NotificationBell from "../common/NotificationBell";

const Navbar = () => {
  const { isAuthenticated, user } = useAuthStore();
  const { itemCount }             = useCartStore();
  const { selectedCity }          = useCityStore();  // ← ADD
  const { mutate: logout }        = useLogout();
  const [menuOpen, setMenuOpen]   = useState(false);
  const navigate                  = useNavigate();

  const isAdmin = user?.role === "ADMIN";
  const isOwner = user?.role === "RESTAURANT_OWNER";
  const isDeliveryPartner = user?.role === "DELIVERY_PARTNER";

  return (
    <header className="bg-white shadow-nav sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 flex-shrink-0">
          <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
            <span className="text-white font-black text-sm">Q</span>
          </div>
          <span className="text-xl font-black text-gray-900">
            Quick<span className="text-primary-500">Bite</span>
          </span>
        </Link>

        {/* Location pill */}
        <button className="hidden md:flex items-center gap-1.5 text-sm text-gray-600 hover:text-primary-500 transition-colors border border-gray-200 rounded-full px-3 py-1.5">
          <MapPin size={14} className="text-primary-500" />
          <span className="font-medium">{selectedCity}</span>
          <ChevronDown size={14} />
        </button>

        {/* Right section */}
        <div className="flex items-center gap-2 ml-auto">

          {/* Cart */}
          {isAuthenticated && !isAdmin && !isOwner && !isDeliveryPartner && (
            <Link
              to="/cart"
              className="relative p-2 text-gray-600 hover:text-primary-500 hover:bg-primary-50 rounded-xl transition-all"
            >
              <ShoppingCart size={22} />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-primary-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                  {itemCount > 9 ? "9+" : itemCount}
                </span>
              )}
            </Link>
          )}

          {/* Notifications */}
          {isAuthenticated && (
            <NotificationBell />
          )}

          {/* Auth */}
          {!isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="text-sm font-semibold text-gray-700 hover:text-primary-500 px-3 py-2 transition-colors"
              >
                Login
              </Link>
              <Link to="/register" className="btn-primary text-sm py-2 px-4">
                Sign Up
              </Link>
            </div>
          ) : (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-gray-100 transition-colors"
              >
                <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                  <span className="text-primary-600 font-bold text-sm">
                    {user?.name?.[0]?.toUpperCase()}
                  </span>
                </div>
                <span className="hidden md:block text-sm font-medium text-gray-700 max-w-[100px] truncate">
                  {user?.name?.split(" ")[0]}
                </span>
                <ChevronDown size={14} className="text-gray-400" />
              </button>

              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 top-12 w-52 bg-white rounded-2xl shadow-card-hover border border-gray-100 py-2 z-20">

                    <div className="px-4 py-2 border-b border-gray-100 mb-1">
                      <p className="font-semibold text-gray-900 text-sm truncate">{user?.name}</p>
                      <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                    </div>

                    {isAdmin && (
                      <MenuItem icon={LayoutDashboard} label="Admin Dashboard" to="/admin" onClick={() => setMenuOpen(false)} />
                    )}
                    {isOwner && (
                      <MenuItem icon={LayoutDashboard} label="Owner Dashboard" to="/owner/dashboard" onClick={() => setMenuOpen(false)} />
                    )}
                    {isDeliveryPartner && (
                     <MenuItem
                       icon={LayoutDashboard}
                        label="Delivery Dashboard"
                         to="/agent/dashboard"
                         onClick={() => setMenuOpen(false)}
                       />
                      )}


                    {!isAdmin && !isDeliveryPartner && (
                      <>
                       <MenuItem
                         icon={Package}
                        label="My Orders"
                        to="/orders"
                        onClick={() => setMenuOpen(false)}
                      />

                      <MenuItem
                          icon={User}
                         label="Profile"
                         to="/profile"
                         onClick={() => setMenuOpen(false)}
                       />

                       {user?.role === "CUSTOMER" && (
                         <MenuItem
                           icon={Store}
                           label="Become an Owner"
                           to="/apply-owner"
                           onClick={() => setMenuOpen(false)}
                         />
                       )}
                      </>
                    )}

                    {isDeliveryPartner && (
                      <>
                      <MenuItem
                        icon={User}
                        label="Profile"
                        to="/profile"
                        onClick={() => setMenuOpen(false)}
                      />
                  </>
                )}




                    <div className="border-t border-gray-100 mt-1 pt-1">
                      <button
                        onClick={() => { setMenuOpen(false); logout(); }}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <LogOut size={15} />
                        Logout
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

const MenuItem = ({ icon: Icon, label, to, onClick }) => (
  <Link
    to={to}
    onClick={onClick}
    className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
  >
    <Icon size={15} className="text-gray-400" />
    {label}
  </Link>
);

export default Navbar;
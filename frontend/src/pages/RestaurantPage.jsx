// src/pages/RestaurantPage.jsx
import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Star, Clock, Bike, ChevronLeft, MapPin, Leaf, Drumstick, Search, X } from "lucide-react";
import MainLayout from "../components/layout/MainLayout";
import MenuCategory from "../components/menu/MenuCategory";
import FloatingCartBar from "../components/cart/FloatingCartBar";
import CartConflictModal from "../components/cart/CartConflictModal";
import { PageSpinner } from "../components/common/Spinner";
import { useRestaurant, useMenu } from "../hooks/useRestaurants";
import { useCart, useAddToCart, useUpdateCartItem, useClearCart } from "../hooks/useCart";
import useAuthStore from "../store/authStore";
import useCartStore from "../store/cartStore";
import { formatCurrency } from "../utils/format";
import toast from "react-hot-toast";

const RestaurantPage = () => {
  const { restaurantId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { restaurantId: cartRestaurantId } = useCartStore();

  const { data: restaurant, isLoading: loadingRestaurant } = useRestaurant(restaurantId);
  const { data: menuData, isLoading: loadingMenu } = useMenu(restaurantId);
  const { data: cartData } = useCart();
  const { mutate: addToCart, isPending: addingToCart } = useAddToCart();
  const { mutate: updateCartItem, isPending: updatingCart } = useUpdateCartItem();
  const { mutate: clearCart, isPending: clearingCart } = useClearCart();

  const [vegFilter, setVegFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState(null);
  const [conflictItem, setConflictItem] = useState(null);
  const [showConflict, setShowConflict] = useState(false);

  const cartItemsMap = {};
  cartData?.cart?.cartItems?.forEach((ci) => { cartItemsMap[ci.menuItemId] = ci.quantity; });

  const categories = menuData ? Object.keys(menuData) : [];

  useEffect(() => {
    if (categories.length > 0 && !activeCategory) setActiveCategory(categories[0]);
  }, [categories]);

  const getFilteredItems = useCallback((items) => {
    let filtered = items;
    if (vegFilter === "veg") filtered = filtered.filter((i) => i.isVeg);
    if (vegFilter === "nonveg") filtered = filtered.filter((i) => !i.isVeg);
    if (searchQuery.trim()) filtered = filtered.filter((i) => i.name.toLowerCase().includes(searchQuery.toLowerCase()));
    return filtered;
  }, [vegFilter, searchQuery]);

  const scrollToCategory = (cat) => {
    setActiveCategory(cat);
    const el = document.getElementById(`category-${cat}`);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 130, behavior: "smooth" });
  };

  const handleAdd = (item) => {
    if (!isAuthenticated) { toast.error("Please login to add items."); navigate("/login"); return; }
    if (cartRestaurantId && cartRestaurantId !== restaurantId) { setConflictItem(item); setShowConflict(true); return; }
    addToCart({ menuItemId: item.id, quantity: 1 }, { onSuccess: () => toast.success(`${item.name} added!`) });
  };

  const handleRemove = (item) => {
    updateCartItem({ menuItemId: item.id, quantity: (cartItemsMap[item.id] || 1) - 1 });
  };

  const handleConflictConfirm = () => {
    clearCart(undefined, {
      onSuccess: () => {
        setShowConflict(false);
        addToCart({ menuItemId: conflictItem.id, quantity: 1 }, { onSuccess: () => toast.success(`${conflictItem.name} added!`) });
        setConflictItem(null);
      },
    });
  };

  if (loadingRestaurant) return <MainLayout><PageSpinner /></MainLayout>;
  if (!restaurant) return <MainLayout><div className="text-center py-20 text-gray-500">Restaurant not found.</div></MainLayout>;

  return (
    <MainLayout>
      {/* Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4">
          <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-gray-500 hover:text-primary-500 pt-4 pb-2 transition-colors">
            <ChevronLeft size={16} /> Back
          </button>
          <div className="flex gap-4 pb-5">
            <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gray-100 flex-shrink-0">
              <img
  src={restaurant.imageUrl || `https://placehold.co/96x96/E8334A/ffffff?text=${restaurant.name.slice(0,2).toUpperCase()}`}
  alt={restaurant.name}
  className="w-full h-full object-cover"
  onError={(e) => {
    e.currentTarget.src = `https://placehold.co/96x96/E8334A/ffffff?text=${restaurant.name.slice(0,2).toUpperCase()}`;
  }}
/>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <h1 className="text-2xl font-black text-gray-900">{restaurant.name}</h1>
                <span className={`flex-shrink-0 text-xs font-bold px-2.5 py-1 rounded-full ${restaurant.isOpen ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                  {restaurant.isOpen ? "● OPEN" : "● CLOSED"}
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-0.5">{restaurant.cuisineType}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3">
                <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-sm font-bold ${restaurant.rating >= 4.5 ? "bg-green-500 text-white" : restaurant.rating >= 4.0 ? "bg-green-400 text-white" : "bg-gray-200 text-gray-600"}`}>
                  <Star size={12} fill="currentColor" />
                  {restaurant.rating > 0 ? restaurant.rating.toFixed(1) : "New"}
                  {restaurant.totalRatings > 0 && <span className="font-normal opacity-80 text-xs">({restaurant.totalRatings})</span>}
                </div>
                <span className="flex items-center gap-1 text-sm text-gray-600"><Clock size={14} className="text-gray-400" />{restaurant.avgDeliveryTime} min</span>
                <span className="flex items-center gap-1 text-sm text-gray-600">
                  <Bike size={14} className="text-gray-400" />
                  {restaurant.deliveryFee === 0 ? <span className="text-green-600 font-medium">Free delivery</span> : formatCurrency(restaurant.deliveryFee) + " delivery"}
                </span>
                <span className="flex items-center gap-1 text-sm text-gray-500"><MapPin size={14} className="text-gray-400" />{restaurant.city}</span>
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* Menu */}
      <div className="max-w-5xl mx-auto px-4 py-4">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <aside className="hidden lg:block w-52 flex-shrink-0">
            <div className="sticky top-[80px] bg-white rounded-2xl shadow-card overflow-hidden">
              <div className="p-3 border-b border-gray-100"><p className="text-xs font-bold text-gray-500 uppercase tracking-wider px-2">Menu</p></div>
              <nav className="py-2 max-h-[70vh] overflow-y-auto scrollbar-hide">
                {categories.map((cat) => (
                  <button key={cat} onClick={() => scrollToCategory(cat)} className={`w-full text-left px-4 py-2.5 text-sm font-medium transition-colors ${activeCategory === cat ? "text-primary-500 bg-primary-50 border-r-2 border-primary-500" : "text-gray-600 hover:bg-gray-50"}`}>
                    {cat} <span className="ml-1 text-xs text-gray-400">({menuData[cat]?.length || 0})</span>
                  </button>
                ))}
              </nav>
            </div>
          </aside>

          {/* Items */}
          <div className="flex-1 min-w-0">
            {/* Filter bar */}
            <div className="bg-white rounded-2xl shadow-card p-3 mb-4 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
                {[{ value: "all", label: "All" }, { value: "veg", label: "Veg", icon: <Leaf size={12} className="text-green-600" /> }, { value: "nonveg", label: "Non-Veg", icon: <Drumstick size={12} className="text-red-500" /> }].map((f) => (
                  <button key={f.value} onClick={() => setVegFilter(f.value)} className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${vegFilter === f.value ? "bg-white shadow text-gray-900" : "text-gray-500 hover:text-gray-700"}`}>
                    {f.icon}{f.label}
                  </button>
                ))}
              </div>
              <div className="flex-1 min-w-[180px] relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="text" placeholder="Search in menu..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-8 pr-8 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400" />
                {searchQuery && <button onClick={() => setSearchQuery("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400"><X size={14} /></button>}
              </div>
            </div>

            {/* Mobile category tabs */}
            <div className="lg:hidden flex gap-2 overflow-x-auto scrollbar-hide pb-2 mb-4">
              {categories.map((cat) => (
                <button key={cat} onClick={() => scrollToCategory(cat)} className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${activeCategory === cat ? "bg-primary-500 text-white border-primary-500" : "bg-white text-gray-600 border-gray-200"}`}>{cat}</button>
              ))}
            </div>

            {loadingMenu ? <PageSpinner /> : categories.length === 0 ? (
              <div className="text-center py-16 text-gray-400">No menu items available yet.</div>
            ) : (
              categories.map((category) => {
                const filteredItems = getFilteredItems(menuData[category] || []);
                if (filteredItems.length === 0) return null;
                return <MenuCategory key={category} category={category} items={filteredItems} cartItems={cartItemsMap} onAdd={handleAdd} onRemove={handleRemove} loading={addingToCart || updatingCart} />;
              })
            )}
            <div className="h-24" />
          </div>
        </div>
      </div>

      <FloatingCartBar itemCount={cartData?.itemCount || 0} subtotal={cartData?.subtotal || 0} restaurantName={restaurant.name} />
      <CartConflictModal isOpen={showConflict} onClose={() => { setShowConflict(false); setConflictItem(null); }} onConfirm={handleConflictConfirm} newRestaurantName={restaurant.name} loading={clearingCart} />
    </MainLayout>
  );
};

export default RestaurantPage;
// src/components/owner/RestaurantStatusCard.jsx
import { Link } from "react-router-dom";
import { UtensilsCrossed, ShoppingBag, ToggleLeft, ToggleRight, ChevronRight, Clock } from "lucide-react";
import { useToggleRestaurantStatus } from "../../hooks/useRestaurants";

const RestaurantStatusCard = ({ restaurant }) => {
  const { mutate: toggle, isPending } = useToggleRestaurantStatus();

  return (
    <div className="bg-white rounded-2xl shadow-card overflow-hidden">
      {/* Header strip */}
      <div className={`h-2 w-full ${restaurant.isOpen ? "bg-green-400" : "bg-gray-300"}`} />

      <div className="p-5">
        {/* Top row */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <span className="text-primary-600 font-black text-lg">
                {restaurant.name[0]}
              </span>
            </div>
            <div>
              <h3 className="font-bold text-gray-900">{restaurant.name}</h3>
              <p className="text-xs text-gray-500 mt-0.5">{restaurant.cuisineType}</p>
              {!restaurant.isApproved && (
                <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700">
                  Pending Approval
                </span>
              )}
            </div>
          </div>

          {/* Toggle open/close */}
          <button
            onClick={() => toggle(restaurant.id)}
            disabled={isPending || !restaurant.isApproved}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
              restaurant.isOpen
                ? "bg-green-50 text-green-700 border-green-200 hover:bg-green-100"
                : "bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100"
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {restaurant.isOpen
              ? <ToggleRight size={16} className="text-green-500" />
              : <ToggleLeft size={16} className="text-gray-400" />
            }
            {restaurant.isOpen ? "Open" : "Closed"}
          </button>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          <StatBox
            icon={ShoppingBag}
            label="Orders"
            value={restaurant._count?.orders ?? 0}
            color="text-blue-500"
            bg="bg-blue-50"
          />
          <StatBox
            icon={UtensilsCrossed}
            label="Menu Items"
            value={restaurant._count?.menuItems ?? 0}
            color="text-purple-500"
            bg="bg-purple-50"
          />
          <StatBox
            icon={Clock}
            label="Avg. Time"
            value={`${restaurant.avgDeliveryTime}m`}
            color="text-orange-500"
            bg="bg-orange-50"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Link
            to={`/owner/restaurants/${restaurant.id}/menu`}
            className="flex-1 flex items-center justify-center gap-1.5 bg-primary-500 hover:bg-primary-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
          >
            <UtensilsCrossed size={14} /> Manage Menu
          </Link>
          <Link
            to={`/owner/restaurants/${restaurant.id}/orders`}
            className="flex items-center gap-1.5 border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
          >
            Orders <ChevronRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
};

const StatBox = ({ icon: Icon, label, value, color, bg }) => (
  <div className={`${bg} rounded-xl p-3 text-center`}>
    <Icon size={16} className={`${color} mx-auto mb-1`} />
    <p className="text-lg font-black text-gray-900">{value}</p>
    <p className="text-[10px] text-gray-500 font-medium">{label}</p>
  </div>
);

export default RestaurantStatusCard;
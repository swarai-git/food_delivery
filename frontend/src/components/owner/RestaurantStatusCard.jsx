// src/components/owner/RestaurantStatusCard.jsx
import { useState }  from "react";
import { Link }      from "react-router-dom";
import {
  UtensilsCrossed, ShoppingBag, ToggleLeft, ToggleRight,
  ChevronRight, Clock, X, Check,
} from "lucide-react";
import { useToggleRestaurantStatus, useUpdateRestaurant } from "../../hooks/useRestaurants";
import ImageUpload from "../common/ImageUpload";

// ── Quick image edit modal ────────────────────────────────────
const ImageEditModal = ({ restaurant, onClose }) => {
  const [imageFile, setImageFile] = useState(null);
  const { mutate: update, isPending } = useUpdateRestaurant(restaurant.id);

  const handleSave = () => {
    if (!imageFile) return onClose();
    const formData = new FormData();
    formData.append("image", imageFile);
    update(formData, { onSuccess: onClose });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-900">Update Restaurant Image</h3>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg">
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        {/* Image Upload Component */}
        <div className="mb-6">
          <ImageUpload
            label=""
            currentImageUrl={restaurant.imageUrl}
            onChange={(file) => setImageFile(file)}
          />
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isPending}
            className="flex-1 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Check size={14} />
            {isPending ? "Saving…" : "Save Image"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Main card ─────────────────────────────────────────────────
const RestaurantStatusCard = ({ restaurant }) => {
  const { mutate: toggle, isPending } = useToggleRestaurantStatus();
  const [showImageEdit, setShowImageEdit] = useState(false);

  return (
    <div className="bg-white rounded-2xl shadow-card overflow-hidden">
      {/* ── Restaurant image with edit button ── */}
      <div
        className="relative h-32 bg-gray-100 cursor-pointer group"
        onClick={() => setShowImageEdit(true)}
      >
        {restaurant.imageUrl ? (
          <img
            src={restaurant.imageUrl}
            alt={restaurant.name}
            className="w-full h-full object-cover"
            onError={(e) => { e.currentTarget.style.display = "none"; }}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-1 text-gray-300">
            <div className="text-2xl text-gray-400">🖼️</div>
            <span className="text-xs font-medium">Click to add image</span>
          </div>
        )}
        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span className="text-white text-sm font-semibold bg-black/50 px-3 py-1.5 rounded-lg">
            ✏️ Change Image
          </span>
        </div>
        {/* Status bar */}
        <div className={`absolute bottom-0 left-0 right-0 h-1.5 ${restaurant.isOpen ? "bg-green-400" : "bg-gray-300"}`} />
      </div>

      <div className="p-5">
        {/* Top row */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h3 className="font-bold text-gray-900">{restaurant.name}</h3>
            <p className="text-xs text-gray-500 mt-0.5">{restaurant.cuisineType}</p>
            {!restaurant.isApproved && (
              <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700">
                Pending Approval
              </span>
            )}
          </div>

          {/* Toggle */}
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
              : <ToggleLeft  size={16} className="text-gray-400"  />
            }
            {restaurant.isOpen ? "Open" : "Closed"}
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          <StatBox icon={ShoppingBag}    label="Orders"     value={restaurant._count?.orders    ?? 0} color="text-blue-500"   bg="bg-blue-50"   />
          <StatBox icon={UtensilsCrossed} label="Menu Items" value={restaurant._count?.menuItems ?? 0} color="text-purple-500" bg="bg-purple-50" />
          <StatBox icon={Clock}           label="Avg. Time"  value={`${restaurant.avgDeliveryTime}m`}  color="text-orange-500" bg="bg-orange-50" />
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

      {/* Image edit modal */}
      {showImageEdit && (
        <ImageEditModal
          restaurant={restaurant}
          onClose={() => setShowImageEdit(false)}
        />
      )}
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
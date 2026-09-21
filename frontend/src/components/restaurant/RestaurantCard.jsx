// src/components/restaurant/RestaurantCard.jsx
import { Link }   from "react-router-dom";
import { Star, Clock, Bike } from "lucide-react";
import { formatCurrency } from "../../utils/format";

const CUISINE_COLORS = {
  "North Indian": "bg-orange-50 text-orange-600",
  "South Indian": "bg-yellow-50 text-yellow-600",
  "Chinese":      "bg-red-50 text-red-600",
  "Indo-Chinese": "bg-red-50 text-red-600",
  "Italian":      "bg-green-50 text-green-600",
  "Pizza":        "bg-green-50 text-green-600",
  "Healthy":      "bg-teal-50 text-teal-600",
  "Salads":       "bg-teal-50 text-teal-600",
  "Mughlai":      "bg-purple-50 text-purple-600",
  "Fast Food":    "bg-blue-50 text-blue-600",
};

// Fallback placeholder when no image URL is set
const getPlaceholderImage = (name) => {
  const colors = ["E8334A", "FF6B35", "F7931E", "004E89", "1A936F"];
  const idx     = (name?.charCodeAt(0) || 0) % colors.length;
  const initials = name?.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "QB";
  return `https://placehold.co/400x200/${colors[idx]}/ffffff?text=${initials}&font=raleway`;
};

const RestaurantCard = ({ restaurant }) => {
  const {
    id, name, cuisineType, imageUrl,
    avgDeliveryTime, deliveryFee, rating,
    totalRatings, minOrderAmount,
  } = restaurant;

  const cuisines   = cuisineType?.split(",").slice(0, 2) || [];
  const displayImg = imageUrl || getPlaceholderImage(name);

  return (
    <Link to={`/restaurants/${id}`} className="block group">
      <div className="card overflow-hidden group-hover:shadow-card-hover transition-shadow duration-200">

        {/* Image */}
        <div className="relative overflow-hidden h-44 bg-gray-100">
          <img
            src={displayImg}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
            onError={(e) => {
              // If image URL fails to load, fall back to placeholder
              e.currentTarget.src = getPlaceholderImage(name);
            }}
          />
          {deliveryFee === 0 && (
            <span className="absolute top-3 left-3 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-lg shadow">
              FREE DELIVERY
            </span>
          )}
          {/* Rating overlay */}
          <div className={`absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-bold shadow ${
            rating >= 4.5 ? "bg-green-500 text-white" :
            rating >= 4.0 ? "bg-green-400 text-white" :
            rating >= 3.5 ? "bg-yellow-400 text-white" :
            "bg-white text-gray-600"
          }`}>
            <Star size={10} fill="currentColor" />
            {rating > 0 ? rating.toFixed(1) : "New"}
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          <h3 className="font-bold text-gray-900 text-base line-clamp-1 group-hover:text-primary-500 transition-colors mb-1.5">
            {name}
          </h3>

          {/* Cuisines */}
          <div className="flex flex-wrap gap-1 mb-3">
            {cuisines.map((c) => (
              <span
                key={c}
                className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                  CUISINE_COLORS[c.trim()] || "bg-gray-100 text-gray-500"
                }`}
              >
                {c.trim()}
              </span>
            ))}
          </div>

          {/* Stats */}
          <div className="flex items-center gap-3 text-xs text-gray-500 border-t border-gray-100 pt-3">
            <span className="flex items-center gap-1">
              <Clock size={12} className="text-primary-400" />
              {avgDeliveryTime} min
            </span>
            <span className="w-px h-3 bg-gray-200" />
            <span className="flex items-center gap-1">
              <Bike size={12} className="text-primary-400" />
              {deliveryFee === 0 ? "Free delivery" : formatCurrency(deliveryFee)}
            </span>
            <span className="w-px h-3 bg-gray-200" />

          </div>
        </div>
      </div>
    </Link>
  );
};

export default RestaurantCard;
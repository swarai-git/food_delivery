// src/components/restaurant/RestaurantCard.jsx
import { Link } from "react-router-dom";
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

// Deterministic placeholder image based on restaurant name
const getRestaurantImage = (name) => {
  const colors = ["E8334A", "FF6B35", "F7C59F", "EFEFD0", "004E89"];
  const idx = name?.charCodeAt(0) % colors.length || 0;
  const initials = name?.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "QB";
  return `https://placehold.co/400x200/${colors[idx]}/ffffff?text=${initials}&font=raleway`;
};

const RestaurantCard = ({ restaurant }) => {
  const {
    id, name, cuisineType, avgDeliveryTime,
    deliveryFee, rating, totalRatings, minOrderAmount,
  } = restaurant;

  const cuisines = cuisineType?.split(",").slice(0, 2) || [];

  return (
    <Link to={`/restaurants/${id}`} className="block group">
      <div className="card overflow-hidden group-hover:shadow-card-hover transition-shadow duration-200">
        {/* Image */}
        <div className="relative overflow-hidden h-44 bg-gray-100">
          <img
            src={getRestaurantImage(name)}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
          {deliveryFee === 0 && (
            <span className="absolute top-3 left-3 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-lg">
              FREE DELIVERY
            </span>
          )}
        </div>

        {/* Info */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <h3 className="font-bold text-gray-900 text-base line-clamp-1 group-hover:text-primary-500 transition-colors">
              {name}
            </h3>
            {/* Rating badge */}
            <div className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-sm font-bold flex-shrink-0 ${
              rating >= 4.5 ? "bg-green-500 text-white" :
              rating >= 4.0 ? "bg-green-400 text-white" :
              rating >= 3.5 ? "bg-yellow-400 text-white" :
              "bg-gray-200 text-gray-600"
            }`}>
              <Star size={11} fill="currentColor" />
              {rating > 0 ? rating.toFixed(1) : "New"}
            </div>
          </div>

          {/* Cuisines */}
          <div className="flex flex-wrap gap-1 mb-3">
            {cuisines.map((c) => (
              <span key={c} className={`text-xs font-medium px-2 py-0.5 rounded-full ${CUISINE_COLORS[c.trim()] || "bg-gray-100 text-gray-500"}`}>
                {c.trim()}
              </span>
            ))}
          </div>

          {/* Stats row */}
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
            <span>Min {formatCurrency(minOrderAmount)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default RestaurantCard;
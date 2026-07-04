// src/components/menu/MenuItemCard.jsx

import { useState } from "react";
import VegDot from "../common/VegDot";
import ItemCounter from "../common/ItemCounter";
import { formatCurrency } from "../../utils/format";

const MenuItemCard = ({ item, cartQuantity, onAdd, onRemove, loading }) => {
  const [imgError, setImgError] = useState(false);

  const placeholderUrl = `https://placehold.co/100x100/f3f4f6/9ca3af?text=${encodeURIComponent(
    item.name.slice(0, 2)
  )}`;

  return (
    <div className="flex gap-4 py-5 border-b border-gray-100 last:border-0">
      {/* Info — left side */}
      <div className="flex-1 min-w-0">
        {/* Veg dot + name */}
        <div className="flex items-start gap-2 mb-1">
          <VegDot isVeg={item.isVeg} size="md" />
          <h4 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-2">
            {item.name}
          </h4>
        </div>

        {/* Price */}
        <p className="text-sm font-bold text-gray-800 mb-2 ml-6">
          {formatCurrency(item.price)}
        </p>

        {/* Description */}
        {item.description && (
          <p className="text-xs text-gray-500 leading-relaxed ml-6 line-clamp-2">
            {item.description}
          </p>
        )}
      </div>

      {/* Image + Add button — right side */}
      <div className="flex flex-col items-center gap-2 flex-shrink-0">
        <div className="w-24 h-20 rounded-xl overflow-hidden bg-gray-100 relative">
          <img
            src={imgError ? placeholderUrl : (item.imageUrl || placeholderUrl)}
            alt={item.name}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>

        {/* ADD / counter button overlaps image slightly */}
        <div className="-mt-3 z-10">
          <ItemCounter
            quantity={cartQuantity}
            onAdd={() => onAdd(item)}
            onRemove={() => onRemove(item)}
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
};

export default MenuItemCard;
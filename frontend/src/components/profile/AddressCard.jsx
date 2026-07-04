// src/components/profile/AddressCard.jsx
import { MapPin, Home, Briefcase, Star } from "lucide-react";

const LABEL_ICONS = {
  Home:  Home,
  Work:  Briefcase,
  Other: MapPin,
};

const AddressCard = ({ address, selected, onSelect, action }) => {
  const Icon = LABEL_ICONS[address.label] || MapPin;

  return (
    <div
      onClick={onSelect}
      className={`relative rounded-2xl border-2 p-4 transition-all duration-150 ${
        onSelect ? "cursor-pointer" : ""
      } ${
        selected
          ? "border-primary-500 bg-primary-50"
          : "border-gray-200 bg-white hover:border-gray-300"
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
          selected ? "bg-primary-500" : "bg-gray-100"
        }`}>
          <Icon size={16} className={selected ? "text-white" : "text-gray-500"} />
        </div>

        {/* Text */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <p className="font-bold text-gray-900 text-sm">{address.label}</p>
            {address.isDefault && (
              <span className="flex items-center gap-0.5 text-[10px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full">
                <Star size={9} fill="currentColor" /> Default
              </span>
            )}
          </div>
          <p className="text-sm text-gray-600 leading-relaxed">
            {address.line1}
            {address.line2 && `, ${address.line2}`}
          </p>
          <p className="text-sm text-gray-500">
            {address.city} — {address.pincode}
          </p>
        </div>

        {/* Selected indicator */}
        {onSelect && (
          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${
            selected ? "border-primary-500 bg-primary-500" : "border-gray-300"
          }`}>
            {selected && <div className="w-2 h-2 rounded-full bg-white" />}
          </div>
        )}
      </div>

      {/* Action slot (edit/delete buttons) */}
      {action && <div className="mt-3 pt-3 border-t border-gray-100">{action}</div>}
    </div>
  );
};

export default AddressCard;
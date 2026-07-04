// src/components/cart/FloatingCartBar.jsx

import { useNavigate } from "react-router-dom";
import { ShoppingCart, ChevronRight } from "lucide-react";
import { formatCurrency } from "../../utils/format";

const FloatingCartBar = ({ itemCount, subtotal, restaurantName }) => {
  const navigate = useNavigate();

  if (!itemCount || itemCount === 0) return null;

  return (
    <div className="fixed bottom-6 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
      <button
        onClick={() => navigate("/cart")}
        className="
          pointer-events-auto
          flex items-center justify-between gap-4
          bg-primary-500 hover:bg-primary-600
          text-white rounded-2xl shadow-2xl
          px-5 py-4 w-full max-w-md
          transition-all duration-200 active:scale-95
        "
      >
        {/* Left — cart icon + count */}
        <div className="flex items-center gap-3">
          <div className="bg-primary-600 rounded-xl p-1.5">
            <ShoppingCart size={18} />
          </div>
          <div className="text-left">
            <p className="text-xs font-medium text-primary-100">
              {itemCount} {itemCount === 1 ? "item" : "items"} added
            </p>
            <p className="text-sm font-bold leading-none mt-0.5">
              {restaurantName}
            </p>
          </div>
        </div>

        {/* Right — price + arrow */}
        <div className="flex items-center gap-2">
          <div className="text-right">
            <p className="text-xs text-primary-100">Subtotal</p>
            <p className="text-sm font-bold">{formatCurrency(subtotal)}</p>
          </div>
          <div className="bg-white/20 rounded-lg p-1">
            <ChevronRight size={18} />
          </div>
        </div>
      </button>
    </div>
  );
};

export default FloatingCartBar;
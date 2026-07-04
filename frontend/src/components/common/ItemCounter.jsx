// src/components/common/ItemCounter.jsx
// The +/- quantity control used on menu items and cart items

import { Minus, Plus } from "lucide-react";

const ItemCounter = ({ quantity, onAdd, onRemove, loading = false, size = "md" }) => {
  const sizes = {
    sm: { btn: "w-6 h-6", text: "text-xs min-w-[16px]", icon: 12 },
    md: { btn: "w-8 h-8", text: "text-sm min-w-[20px]", icon: 14 },
    lg: { btn: "w-9 h-9", text: "text-base min-w-[24px]", icon: 16 },
  };

  const s = sizes[size];

  if (!quantity || quantity === 0) {
    return (
      <button
        onClick={onAdd}
        disabled={loading}
        className={`
          flex items-center justify-center gap-1
          bg-white border-2 border-primary-500 text-primary-500
          font-bold rounded-xl px-4 py-1.5 text-sm
          hover:bg-primary-500 hover:text-white
          transition-all duration-150
          disabled:opacity-50 disabled:cursor-not-allowed
        `}
      >
        <Plus size={14} />
        ADD
      </button>
    );
  }

  return (
    <div className="flex items-center gap-1 bg-primary-500 rounded-xl overflow-hidden">
      <button
        onClick={onRemove}
        disabled={loading}
        className={`${s.btn} flex items-center justify-center text-white hover:bg-primary-600 transition-colors disabled:opacity-50`}
      >
        <Minus size={s.icon} />
      </button>

      <span className={`${s.text} text-white font-bold text-center select-none`}>
        {quantity}
      </span>

      <button
        onClick={onAdd}
        disabled={loading}
        className={`${s.btn} flex items-center justify-center text-white hover:bg-primary-600 transition-colors disabled:opacity-50`}
      >
        <Plus size={s.icon} />
      </button>
    </div>
  );
};

export default ItemCounter;
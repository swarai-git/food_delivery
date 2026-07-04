// src/components/menu/MenuCategory.jsx

import MenuItemCard from "./MenuItemCard";

const MenuCategory = ({ category, items, cartItems, onAdd, onRemove, loading }) => {
  return (
    <div id={`category-${category}`} className="mb-2">
      {/* Category header */}
      <div className="sticky top-[120px] bg-gray-50 z-10 py-3 border-b-2 border-gray-200">
        <h3 className="text-base font-bold text-gray-900 uppercase tracking-wide">
          {category}
          <span className="ml-2 text-xs font-normal text-gray-400 normal-case">
            ({items.length} items)
          </span>
        </h3>
      </div>

      {/* Items list */}
      <div className="bg-white px-4 rounded-b-xl">
        {items.map((item) => (
          <MenuItemCard
            key={item.id}
            item={item}
            cartQuantity={cartItems[item.id] || 0}
            onAdd={onAdd}
            onRemove={onRemove}
            loading={loading}
          />
        ))}
      </div>
    </div>
  );
};

export default MenuCategory;
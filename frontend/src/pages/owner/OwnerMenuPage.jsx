// src/pages/owner/OwnerMenuPage.jsx
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Plus, Edit2, Trash2, ChevronLeft, Eye, EyeOff } from "lucide-react";
import MainLayout from "../../components/layout/MainLayout";
import MenuItemForm from "../../components/owner/MenuItemForm";
import VegDot from "../../components/common/VegDot";
import Button from "../../components/common/Button";
import EmptyState from "../../components/common/EmptyState";
import { PageSpinner } from "../../components/common/Spinner";
import { useMenu, useAddMenuItem, useUpdateMenuItem, useDeleteMenuItem } from "../../hooks/useRestaurants";
import { formatCurrency } from "../../utils/format";
import { UtensilsCrossed } from "lucide-react";

const OwnerMenuPage = () => {
  const { restaurantId } = useParams();
  const navigate = useNavigate();

  const { data: menuData, isLoading } = useMenu(restaurantId);
  const { mutate: addItem,    isPending: adding   } = useAddMenuItem(restaurantId);
  const { mutate: updateItem, isPending: updating } = useUpdateMenuItem(restaurantId);
  const { mutate: deleteItem, isPending: deleting } = useDeleteMenuItem(restaurantId);

  const [showForm,   setShowForm]   = useState(false);
  const [editItem,   setEditItem]   = useState(null);
  const [activeCategory, setActiveCategory] = useState(null);

  const categories = menuData ? Object.keys(menuData) : [];
  const displayCategory = activeCategory || categories[0];

  const handleAdd = (data) => {
    addItem(data, { onSuccess: () => setShowForm(false) });
  };

  const handleUpdate = (data) => {
    updateItem(
      { menuItemId: editItem.id, data },
      { onSuccess: () => setEditItem(null) }
    );
  };

  if (isLoading) return <MainLayout><PageSpinner /></MainLayout>;

  const allItems = categories.flatMap((cat) => menuData[cat] || []);

  return (
    <MainLayout>
      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/owner/dashboard")}
              className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <ChevronLeft size={20} className="text-gray-600" />
            </button>
            <div>
              <h1 className="text-xl font-black text-gray-900">Menu Management</h1>
              <p className="text-sm text-gray-500">
                {allItems.length} items across {categories.length} categories
              </p>
            </div>
          </div>
          <Button variant="primary" onClick={() => setShowForm(true)}>
            <Plus size={14} /> Add Item
          </Button>
        </div>

        {/* Add / Edit Form modals */}
        {showForm && (
          <MenuItemForm
            onSubmit={handleAdd}
            onClose={() => setShowForm(false)}
            loading={adding}
          />
        )}
        {editItem && (
          <MenuItemForm
            initialValues={editItem}
            onSubmit={handleUpdate}
            onClose={() => setEditItem(null)}
            loading={updating}
          />
        )}

        {/* Content */}
        {categories.length === 0 ? (
          <EmptyState
            icon={UtensilsCrossed}
            title="Menu is empty"
            description="Add your first menu item to get started."
            action={
              <Button variant="primary" onClick={() => setShowForm(true)}>
                <Plus size={14} /> Add First Item
              </Button>
            }
          />
        ) : (
          <div className="flex flex-col lg:flex-row gap-5">
            {/* Category sidebar */}
            <aside className="lg:w-48 flex-shrink-0">
              <div className="bg-white rounded-2xl shadow-card overflow-hidden sticky top-20">
                <div className="p-3 border-b border-gray-100">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider px-2">
                    Categories
                  </p>
                </div>
                <nav className="py-2">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`w-full text-left px-4 py-2.5 text-sm font-medium transition-colors ${
                        displayCategory === cat
                          ? "text-primary-500 bg-primary-50 border-r-2 border-primary-500"
                          : "text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      {cat}
                      <span className="ml-1 text-xs text-gray-400">
                        ({menuData[cat]?.length || 0})
                      </span>
                    </button>
                  ))}
                </nav>
              </div>
            </aside>

            {/* Items */}
            <div className="flex-1 min-w-0">
              <div className="bg-white rounded-2xl shadow-card overflow-hidden">
                <div className="px-5 py-3 border-b border-gray-100 bg-gray-50">
                  <h3 className="font-bold text-gray-900">{displayCategory}</h3>
                </div>

                {(menuData[displayCategory] || []).map((item, idx, arr) => (
                  <div
                    key={item.id}
                    className={`flex items-center gap-4 px-5 py-4 ${
                      idx < arr.length - 1 ? "border-b border-gray-100" : ""
                    } ${!item.isAvailable ? "opacity-50" : ""}`}
                  >
                    {/* Veg dot */}
                    <VegDot isVeg={item.isVeg} size="md" />

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-gray-900 text-sm">{item.name}</p>
                        {!item.isAvailable && (
                          <span className="text-[10px] font-bold bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">
                            UNAVAILABLE
                          </span>
                        )}
                      </div>
                      {item.description && (
                        <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">
                          {item.description}
                        </p>
                      )}
                      <p className="text-sm font-bold text-gray-800 mt-1">
                        {formatCurrency(item.price)}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1">
                      {/* Toggle availability */}
                      <button
                        onClick={() =>
                          updateItem({ menuItemId: item.id, data: { isAvailable: !item.isAvailable } })
                        }
                        disabled={updating}
                        title={item.isAvailable ? "Mark unavailable" : "Mark available"}
                        className="p-2 text-gray-400 hover:text-primary-500 hover:bg-primary-50 rounded-lg transition-colors"
                      >
                        {item.isAvailable
                          ? <Eye size={16} />
                          : <EyeOff size={16} />
                        }
                      </button>

                      {/* Edit */}
                      <button
                        onClick={() => setEditItem(item)}
                        className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit2 size={15} />
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => deleteItem(item.id)}
                        disabled={deleting}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default OwnerMenuPage;
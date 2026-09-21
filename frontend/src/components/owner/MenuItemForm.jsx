// src/components/owner/MenuItemForm.jsx
import { useState } from "react";
import { X, ImageIcon } from "lucide-react";
import Input  from "../common/Input";
import Button from "../common/Button";
import ImageUpload from "../common/ImageUpload";

const CATEGORIES = [
  "Starters", "Main Course", "Breads", "Rice & Biryani",
  "Noodles & Rice", "Gravy", "Pizzas", "Sides",
  "Bowls", "Salads", "Wraps", "Desserts", "Beverages",
];

const defaultForm = {
  name: "", description: "", price: "",
  category: "", isVeg: true, isAvailable: true,
  sortOrder: 0, imageUrl: "", imageFile: null
};

const MenuItemForm = ({ onSubmit, onClose, loading, initialValues = {} }) => {
  const [form,   setForm]   = useState({ ...defaultForm, ...initialValues });
  const [errors, setErrors] = useState({});

  const set = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.name.trim())     e.name     = "Name is required.";
    if (!form.price || isNaN(form.price) || Number(form.price) < 0)
                                e.price    = "Enter a valid price.";
    if (!form.category)         e.category = "Category is required.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    const formData = new FormData();
    formData.append("name", form.name);
    if (form.description) formData.append("description", form.description);
    formData.append("price", parseFloat(form.price));
    formData.append("category", form.category);
    formData.append("isVeg", form.isVeg);
    formData.append("isAvailable", form.isAvailable);
    formData.append("sortOrder", parseInt(form.sortOrder) || 0);
    
    if (form.imageFile) {
      formData.append("image", form.imageFile);
    }
    
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
          <h3 className="font-bold text-gray-900">
            {initialValues.name ? "Edit Menu Item" : "Add Menu Item"}
          </h3>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <Input
            label="Item Name *"
            placeholder="e.g. Butter Chicken"
            value={form.name}
            onChange={set("name")}
            error={errors.name}
          />

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Description
            </label>
            <textarea
              rows={2}
              placeholder="Brief description of the dish..."
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:border-primary-400 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Price (₹) *"
              type="number"
              placeholder="0"
              min="0"
              step="0.01"
              value={form.price}
              onChange={set("price")}
              error={errors.price}
            />
            <Input
              label="Sort Order"
              type="number"
              placeholder="0"
              min="0"
              value={form.sortOrder}
              onChange={set("sortOrder")}
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Category *
            </label>
            <select
              value={form.category}
              onChange={set("category")}
              className={`input-field ${errors.category ? "border-red-400" : ""}`}
            >
              <option value="">Select category...</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-1 text-xs text-red-500">{errors.category}</p>
            )}
          </div>

          {/* ── Image Upload ── */}
          <ImageUpload 
            label="Food Image"
            currentImageUrl={form.imageUrl}
            onChange={(file) => setForm(f => ({ ...f, imageFile: file }))}
          />

          {/* Veg toggle */}
          <div className="flex gap-3">
            {[
              { value: true,  label: "🟢 Veg"     },
              { value: false, label: "🔴 Non-Veg" },
            ].map((opt) => (
              <button
                key={String(opt.value)}
                type="button"
                onClick={() => setForm((f) => ({ ...f, isVeg: opt.value }))}
                className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-semibold transition-all ${
                  form.isVeg === opt.value
                    ? "border-primary-500 bg-primary-50 text-primary-600"
                    : "border-gray-200 text-gray-500 hover:border-gray-300"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Availability */}
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={form.isAvailable}
              onChange={(e) => setForm((f) => ({ ...f, isAvailable: e.target.checked }))}
              className="w-4 h-4 accent-primary-500"
            />
            <span className="text-sm text-gray-600">Item is currently available</span>
          </label>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" fullWidth onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" fullWidth loading={loading}>
              {initialValues.name ? "Update Item" : "Add Item"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MenuItemForm;
// src/components/cart/CartConflictModal.jsx

import { AlertTriangle, X } from "lucide-react";
import Button from "../common/Button";

const CartConflictModal = ({ isOpen, onClose, onConfirm, newRestaurantName, loading }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-in fade-in zoom-in duration-200">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <X size={20} />
        </button>

        {/* Icon */}
        <div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertTriangle size={28} className="text-orange-500" />
        </div>

        {/* Text */}
        <h3 className="text-lg font-bold text-gray-900 text-center mb-2">
          Start fresh cart?
        </h3>
        <p className="text-sm text-gray-500 text-center mb-6">
          Your cart has items from another restaurant. Adding items from{" "}
          <span className="font-semibold text-gray-700">{newRestaurantName}</span> will
          clear your current cart.
        </p>

        {/* Actions */}
        <div className="flex gap-3">
          <Button variant="outline" fullWidth onClick={onClose}>
            Keep existing
          </Button>
          <Button
            variant="primary"
            fullWidth
            loading={loading}
            onClick={onConfirm}
          >
            Start new cart
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CartConflictModal;
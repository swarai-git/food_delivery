// src/pages/CartPage.jsx
import { useNavigate } from "react-router-dom";
import { ShoppingCart, Trash2, ArrowRight, Store } from "lucide-react";
import MainLayout from "../components/layout/MainLayout";
import ItemCounter from "../components/common/ItemCounter";
import VegDot from "../components/common/VegDot";
import Button from "../components/common/Button";
import EmptyState from "../components/common/EmptyState";
import { PageSpinner } from "../components/common/Spinner";
import { useCart, useUpdateCartItem, useClearCart } from "../hooks/useCart";
import { formatCurrency } from "../utils/format";

const TAX_RATE = 0.05;

const CartPage = () => {
  const navigate = useNavigate();
  const { data: cartData, isLoading } = useCart();
  const { mutate: updateItem, isPending: updating } = useUpdateCartItem();
  const { mutate: clearCart, isPending: clearing } = useClearCart();

  const cart = cartData?.cart;
  const items = cart?.cartItems || [];
  const subtotal = cartData?.subtotal || 0;
  const taxAmount = parseFloat((subtotal * TAX_RATE).toFixed(2));
  const total = parseFloat((subtotal + taxAmount).toFixed(2));

  if (isLoading) return <MainLayout><PageSpinner /></MainLayout>;

  if (!cart || items.length === 0) {
    return (
      <MainLayout>
        <div className="max-w-lg mx-auto px-4 py-8">
          <EmptyState
            icon={ShoppingCart}
            title="Your cart is empty"
            description="Looks like you haven't added anything yet. Browse restaurants and add items to get started."
            action={<Button onClick={() => navigate("/")}>Browse Restaurants</Button>}
          />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-black text-gray-900 mb-6">Your Cart</h1>
        <div className="flex flex-col lg:flex-row gap-6">

          {/* Items */}
          <div className="flex-1">
            <div className="bg-white rounded-2xl shadow-card p-4 mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-primary-100 rounded-xl flex items-center justify-center">
                  <Store size={18} className="text-primary-500" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Ordering from</p>
                  <p className="font-bold text-gray-900 text-sm">Restaurant</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => clearCart()} loading={clearing} className="text-red-400 hover:text-red-500 hover:bg-red-50">
                <Trash2 size={14} /> Clear
              </Button>
            </div>

            <div className="bg-white rounded-2xl shadow-card overflow-hidden">
              {items.map((item, idx) => (
                <div key={item.id} className={`flex items-center gap-4 p-4 ${idx < items.length - 1 ? "border-b border-gray-100" : ""}`}>
                  <VegDot isVeg={item.menuItem?.isVeg} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 text-sm line-clamp-1">{item.menuItem?.name || "Item"}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{formatCurrency(item.unitPrice)} each</p>
                  </div>
                  <p className="font-bold text-gray-800 text-sm w-16 text-right">{formatCurrency(item.unitPrice * item.quantity)}</p>
                  <ItemCounter
                    quantity={item.quantity}
                    onAdd={() => updateItem({ menuItemId: item.menuItemId, quantity: item.quantity + 1 })}
                    onRemove={() => updateItem({ menuItemId: item.menuItemId, quantity: item.quantity - 1 })}
                    loading={updating}
                    size="sm"
                  />
                </div>
              ))}
            </div>

            <button onClick={() => navigate("/")} className="mt-3 text-sm text-primary-500 font-semibold hover:underline flex items-center gap-1">
              + Add more items
            </button>
          </div>

          {/* Bill */}
          <div className="lg:w-80 flex-shrink-0">
            <div className="bg-white rounded-2xl shadow-card p-5 sticky top-20">
              <h2 className="font-bold text-gray-900 mb-4">Bill Summary</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Item total <span className="text-xs text-gray-400">({cartData?.itemCount} items)</span></span>
                  <span className="font-medium text-gray-900">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>GST &amp; charges (5%)</span>
                  <span className="font-medium text-gray-900">{formatCurrency(taxAmount)}</span>
                </div>
                <div className="flex justify-between text-gray-500 text-xs">
                  <span>Delivery fee</span>
                  <span className="text-gray-400 italic">calculated at checkout</span>
                </div>
                <div className="border-t border-dashed border-gray-200 pt-3 flex justify-between font-bold text-base">
                  <span>Subtotal</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>
              {subtotal > 500 && (
                <div className="mt-4 bg-green-50 rounded-xl px-3 py-2 text-xs text-green-700 font-medium">
                  🎉 You're saving on a great meal!
                </div>
              )}
              <Button variant="primary" fullWidth size="lg" className="mt-5" onClick={() => navigate("/checkout")}>
                Proceed to Checkout <ArrowRight size={16} />
              </Button>
              <p className="text-center text-xs text-gray-400 mt-3">Delivery address &amp; payment on next step</p>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default CartPage;
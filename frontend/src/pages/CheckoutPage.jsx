// ============================================================
// src/pages/CheckoutPage.jsx — Mock Payment Version
// ============================================================

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MapPin, CreditCard, Banknote, Plus, ChevronRight,
  ShieldCheck, Tag, AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import { usePlaceOrder }          from "../hooks/useOrders";
import { useCart }                from "../hooks/useCart";
import { useAddresses }           from "../hooks/useUser";
import { useMockPaymentCheckout } from "../hooks/usePayment";
import useAuthStore               from "../store/authStore";
import MockPaymentModal           from "../components/payment/MockPaymentModal";

import Button      from "../components/common/Button";
import PageSpinner from "../components/common/Spinner";
import EmptyState  from "../components/common/EmptyState";

const PAYMENT_METHODS = [
  {
    id:          "ONLINE",
    label:       "Pay Online",
    description: "UPI · Cards · Net Banking · Wallets",
    icon:        CreditCard,
    badge:       "Recommended",
  },
  {
    id:          "CASH_ON_DELIVERY",
    label:       "Cash on Delivery",
    description: "Pay when your order arrives",
    icon:        Banknote,
    badge:       null,
  },
];

const AmountRow = ({ label, value, bold = false, highlight = false }) => (
  <div className={`flex justify-between items-center py-1.5 ${bold ? "font-semibold text-gray-900" : "text-gray-600"}`}>
    <span className={highlight ? "text-green-600 font-medium" : ""}>{label}</span>
    <span className={highlight ? "text-green-600 font-medium" : ""}>{value}</span>
  </div>
);

export default function CheckoutPage() {
  const navigate = useNavigate();
  const user     = useAuthStore((s) => s.user);

  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [paymentMethod,     setPaymentMethod]      = useState("ONLINE");
  const [instructions,      setInstructions]       = useState("");

  // ── KEY FIX: blocks "cart empty" redirect while modal is open ──
  const [isPaymentPending, setIsPaymentPending]    = useState(false);

  const { data: cartData,    isLoading: cartLoading    } = useCart();
  const { data: addressData, isLoading: addressLoading } = useAddresses();
  const { mutateAsync: placeOrder, isPending: placing }  = usePlaceOrder();
  const {
    openCheckout,
    isModalOpen,
    modalProps,
    isVerifying,
  } = useMockPaymentCheckout();

  if (cartLoading || addressLoading) return <PageSpinner />;

  const cart      = cartData?.cart;
  const addresses = Array.isArray(addressData) ? addressData : [];

  // ── Only show empty state if payment is NOT pending ───────────
  // After placeOrder runs, cart is deleted on backend.
  // Without this guard, cart refetch causes "empty cart" flash
  // before the modal opens, dismounting this component.
  if (!isPaymentPending && (!cart || cart.cartItems?.length === 0)) {
    return (
      <EmptyState
        icon={Tag}
        title="Your cart is empty"
        description="Add items from a restaurant to checkout."
        action={<Button onClick={() => navigate("/")}>Browse Restaurants</Button>}
      />
    );
  }

  const activeAddressId =
    selectedAddressId ?? addresses.find((a) => a.isDefault)?.id ?? addresses[0]?.id;

  const restaurant  = cart?.restaurant;
  const deliveryFee = restaurant?.deliveryFee ?? 0;
  const subtotal    = cart?.cartItems?.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity, 0
  ) ?? 0;
  const taxAmount = parseFloat((subtotal * 0.05).toFixed(2));
  const total     = parseFloat((subtotal + deliveryFee + taxAmount).toFixed(2));

  const handlePlaceOrder = async () => {
    if (!activeAddressId) {
      toast.error("Please select a delivery address.");
      return;
    }

    try {
      // Lock the UI before placeOrder so cart refetch
      // doesn't unmount this component mid-flow
      if (paymentMethod === "ONLINE") setIsPaymentPending(true);

      const response = await placeOrder({
        addressId:           activeAddressId,
        paymentMethod,
        specialInstructions: instructions || undefined,
      });

      const orderId = response?.data?.data?.order?.id;

      if (!orderId) {
        setIsPaymentPending(false);
        toast.error("Order created but ID missing. Check your orders page.");
        navigate("/orders");
        return;
      }

      if (paymentMethod === "ONLINE") {
        // Open mock payment modal — isPaymentPending keeps page alive
        openCheckout({
          orderId,
          amount:      total,
          orderNumber: orderId.slice(0, 8).toUpperCase(),
          userDetails: { name: user?.name, email: user?.email },
        });
      } else {
        // COD — navigate immediately
        toast.success("Order placed! Pay when your food arrives. 🍔");
        navigate(`/orders/${orderId}`);
      }
    } catch (err) {
      setIsPaymentPending(false);
      console.error("[Checkout] Order placement failed:", err);
    }
  };

  const isSubmitting = placing || isVerifying;

  return (
    <>
      {/* ── Mock Payment Modal ─────────────────────────── */}
      <MockPaymentModal
        isOpen={isModalOpen}
        merchantName={restaurant?.name ?? "QuickBite"}
        {...modalProps}
      />

      <div className="min-h-screen bg-gray-50">
        <div className="max-w-5xl mx-auto px-4 py-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Checkout</h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* ── Left column ────────────────────────────── */}
            <div className="lg:col-span-2 space-y-4">

              {/* Delivery address */}
              <div className="card p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-red-500" />
                    Delivery Address
                  </h2>
                  <button
                    onClick={() => navigate("/profile")}
                    className="text-sm text-red-500 hover:text-red-600 flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add New
                  </button>
                </div>

                {addresses.length === 0 ? (
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-yellow-50 border border-yellow-200">
                    <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-yellow-700">
                      No saved addresses. Add one from your profile.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {addresses.map((addr) => (
                      <label
                        key={addr.id}
                        className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          activeAddressId === addr.id
                            ? "border-red-500 bg-red-50"
                            : "border-gray-200 hover:border-gray-300 bg-white"
                        }`}
                      >
                        <input
                          type="radio"
                          name="address"
                          value={addr.id}
                          checked={activeAddressId === addr.id}
                          onChange={() => setSelectedAddressId(addr.id)}
                          className="mt-1 accent-red-500"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="font-medium text-gray-900 text-sm">{addr.label}</span>
                            {addr.isDefault && (
                              <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                                Default
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 leading-snug">
                            {addr.line1}{addr.line2 ? `, ${addr.line2}` : ""}, {addr.city}, {addr.state} – {addr.pincode}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Payment method */}
              <div className="card p-5">
                <h2 className="font-semibold text-gray-900 flex items-center gap-2 mb-4">
                  <CreditCard className="w-4 h-4 text-red-500" />
                  Payment Method
                </h2>
                <div className="space-y-3">
                  {PAYMENT_METHODS.map((method) => {
                    const Icon = method.icon;
                    return (
                      <label
                        key={method.id}
                        className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          paymentMethod === method.id
                            ? "border-red-500 bg-red-50"
                            : "border-gray-200 hover:border-gray-300 bg-white"
                        }`}
                      >
                        <input
                          type="radio"
                          name="payment"
                          value={method.id}
                          checked={paymentMethod === method.id}
                          onChange={() => setPaymentMethod(method.id)}
                          className="accent-red-500"
                        />
                        <div className={`p-2 rounded-lg ${paymentMethod === method.id ? "bg-red-100" : "bg-gray-100"}`}>
                          <Icon className={`w-5 h-5 ${paymentMethod === method.id ? "text-red-500" : "text-gray-500"}`} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-900">{method.label}</span>
                            {method.badge && (
                              <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                                {method.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-500">{method.description}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>

                {paymentMethod === "ONLINE" && (
                  <div className="mt-3 flex items-center gap-2 text-xs text-gray-500 bg-gray-50 rounded-lg p-3">
                    <ShieldCheck className="w-4 h-4 text-green-500 flex-shrink-0" />
                    <span>
                      Demo payment gateway — simulates UPI, Cards, Net Banking & Wallets.
                      No real payment is processed.
                    </span>
                  </div>
                )}
              </div>

              {/* Special instructions */}
              <div className="card p-5">
                <h2 className="font-semibold text-gray-900 mb-3">Special Instructions</h2>
                <textarea
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="E.g. Extra spicy, no onions, ring the bell…"
                  className="input-field w-full resize-none h-24 text-sm"
                  maxLength={300}
                />
                <p className="text-xs text-gray-400 mt-1 text-right">{instructions.length}/300</p>
              </div>
            </div>

            {/* ── Right column ─────────────────────────────── */}
            <div className="lg:col-span-1">
              <div className="card p-5 sticky top-24">
                <h2 className="font-semibold text-gray-900 mb-4">Order Summary</h2>

                <div className="flex items-center gap-3 pb-4 border-b border-gray-100 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                    {restaurant?.imageUrl ? (
                      <img src={restaurant.imageUrl} alt={restaurant.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gray-200" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-sm text-gray-900 truncate">{restaurant?.name}</p>
                    <p className="text-xs text-gray-500">
                      {cart?.cartItems?.length} item{cart?.cartItems?.length !== 1 ? "s" : ""}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 mb-4 max-h-40 overflow-y-auto pr-1">
                  {cart?.cartItems?.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm text-gray-600">
                      <span className="truncate mr-2">
                        {item.quantity}× {item.menuItem?.name ?? item.itemName}
                      </span>
                      <span className="flex-shrink-0 font-medium">
                        ₹{(item.unitPrice * item.quantity).toFixed(0)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-100 pt-3 space-y-0.5">
                  <AmountRow label="Subtotal"     value={`₹${subtotal.toFixed(0)}`} />
                  <AmountRow
                    label="Delivery fee"
                    value={deliveryFee === 0 ? "Free" : `₹${deliveryFee.toFixed(0)}`}
                    highlight={deliveryFee === 0}
                  />
                  <AmountRow label="GST (5%)" value={`₹${taxAmount.toFixed(0)}`} />
                  <div className="border-t border-gray-200 pt-2 mt-2">
                    <AmountRow label="Total" value={`₹${total.toFixed(0)}`} bold />
                  </div>
                </div>

                <Button
                  variant="primary"
                  fullWidth
                  className="mt-5"
                  onClick={handlePlaceOrder}
                  loading={isSubmitting}
                  disabled={isSubmitting || addresses.length === 0}
                >
                  {isSubmitting
                    ? "Processing…"
                    : paymentMethod === "ONLINE"
                    ? `Pay ₹${total.toFixed(0)}`
                    : `Place Order · ₹${total.toFixed(0)}`}
                  {!isSubmitting && <ChevronRight className="w-4 h-4 ml-1" />}
                </Button>

                <p className="text-xs text-center text-gray-400 mt-3">
                  By placing this order you agree to our Terms of Service
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
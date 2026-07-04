// src/pages/CheckoutPage.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Plus, CreditCard, Banknote, ChevronLeft, ShoppingBag, CheckCircle } from "lucide-react";
import MainLayout from "../components/layout/MainLayout";
import AddressCard from "../components/profile/AddressCard";
import AddressForm from "../components/profile/AddressForm";
import PaymentModal from "../components/payment/PaymentModal";
import Button from "../components/common/Button";
import { PageSpinner } from "../components/common/Spinner";
import { useCart } from "../hooks/useCart";
import { useAddresses, useAddAddress } from "../hooks/useUser";
import { usePlaceOrder } from "../hooks/useOrders";
import { useCreatePaymentOrder, useVerifyPayment } from "../hooks/usePayment";
import { formatCurrency } from "../utils/format";
import toast from "react-hot-toast";

const TAX_RATE   = 0.05;
const DELIVERY_FEE = 30;

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { data: cartData,  isLoading: cartLoading  } = useCart();
  const { data: addresses, isLoading: addrLoading  } = useAddresses();
  const { mutate: addAddress,       isPending: addingAddr    } = useAddAddress();
  const { mutate: placeOrder,       isPending: placingOrder  } = usePlaceOrder();
  const { mutate: createPayOrder,   isPending: creatingPay   } = useCreatePaymentOrder();
  const { mutate: verifyPayment,    isPending: verifyingPay  } = useVerifyPayment();

  const [selectedAddressId,  setSelectedAddressId]  = useState(null);
  const [paymentMethod,      setPaymentMethod]       = useState("CASH_ON_DELIVERY");
  const [showAddForm,        setShowAddForm]         = useState(false);
  const [specialInstructions,setSpecialInstructions] = useState("");
  const [showPaymentModal,   setShowPaymentModal]    = useState(false);
  const [paymentData,        setPaymentData]         = useState(null);
  const [pendingOrderId,     setPendingOrderId]      = useState(null);

  const defaultAddr     = addresses?.find((a) => a.isDefault);
  const activeAddressId = selectedAddressId || defaultAddr?.id;
  const cart            = cartData?.cart;
  const items           = cart?.cartItems || [];
  const subtotal        = cartData?.subtotal || 0;
  const taxAmount       = parseFloat((subtotal * TAX_RATE).toFixed(2));
  const total           = parseFloat((subtotal + DELIVERY_FEE + taxAmount).toFixed(2));

  const handleAddAddress = (formData) => {
    addAddress(formData, {
      onSuccess: ({ data }) => {
        setSelectedAddressId(data.data.address.id);
        setShowAddForm(false);
      },
    });
  };

  // ── Place Order ────────────────────────────────────────────
  const handlePlaceOrder = () => {
    if (!activeAddressId) {
      toast.error("Please select a delivery address.");
      return;
    }

    if (paymentMethod === "CASH_ON_DELIVERY") {
      // COD — place order directly
      placeOrder({
        addressId: activeAddressId,
        paymentMethod: "CASH_ON_DELIVERY",
        specialInstructions: specialInstructions.trim() || undefined,
      });
      return;
    }

    // ONLINE — first place order, then initiate payment
    placeOrder(
      {
        addressId: activeAddressId,
        paymentMethod: "ONLINE",
        specialInstructions: specialInstructions.trim() || undefined,
      },
      {
        onSuccess: ({ data }) => {
          const newOrderId = data.data.order.id;
          setPendingOrderId(newOrderId);

          // Create Razorpay/simulated payment order
          createPayOrder(newOrderId, {
            onSuccess: (payData) => {
              setPaymentData({ ...payData, amount: total });
              setShowPaymentModal(true);
            },
          });
        },
      }
    );
  };

  // ── Payment success callback ───────────────────────────────
  const handlePaymentSuccess = ({ gatewayPaymentId, gatewayOrderId }) => {
    setShowPaymentModal(false);
    verifyPayment({
      orderId:          pendingOrderId,
      gatewayOrderId,
      gatewayPaymentId,
    });
  };

  // ── Payment failure callback ───────────────────────────────
  const handlePaymentFailure = () => {
    setShowPaymentModal(false);
    toast.error("Payment failed. Your order is saved — retry from Order Detail page.");
    if (pendingOrderId) navigate(`/orders/${pendingOrderId}`);
  };

  if (cartLoading || addrLoading) return <MainLayout><PageSpinner /></MainLayout>;
  if (!cart || items.length === 0) { navigate("/cart"); return null; }

  const PAYMENT_METHODS = [
    {
      value:    "CASH_ON_DELIVERY",
      label:    "Cash on Delivery",
      desc:     "Pay cash when your order arrives",
      icon:     <Banknote size={22} className="text-green-600" />,
      disabled: false,
    },
    {
      value:    "ONLINE",
      label:    "Online Payment",
      desc:     "Credit / Debit Card · UPI · Net Banking",
      icon:     <CreditCard size={22} className="text-blue-500" />,
      disabled: false, // ← NOW ENABLED
    },
  ];

  const isProcessing = placingOrder || creatingPay || verifyingPay;

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate("/cart")} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
            <ChevronLeft size={20} className="text-gray-600" />
          </button>
          <h1 className="text-2xl font-black text-gray-900">Checkout</h1>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">

          {/* ── Left ──────────────────────────────────────── */}
          <div className="flex-1 space-y-5">

            {/* Delivery Address */}
            <div className="bg-white rounded-2xl shadow-card p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <MapPin size={18} className="text-primary-500" />
                  <h2 className="font-bold text-gray-900">Delivery Address</h2>
                </div>
                {!showAddForm && (
                  <button onClick={() => setShowAddForm(true)} className="flex items-center gap-1 text-sm text-primary-500 font-semibold hover:underline">
                    <Plus size={14} /> Add new
                  </button>
                )}
              </div>

              {showAddForm && (
                <div className="mb-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
                  <p className="text-sm font-semibold text-gray-700 mb-3">Add new address</p>
                  <AddressForm onSubmit={handleAddAddress} onCancel={() => setShowAddForm(false)} loading={addingAddr} />
                </div>
              )}

              {addresses?.length === 0 && !showAddForm ? (
                <div className="text-center py-6 text-gray-400">
                  <MapPin size={32} className="mx-auto mb-2 opacity-40" />
                  <p className="text-sm">No saved addresses. Add one above.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {addresses?.map((addr) => (
                    <AddressCard key={addr.id} address={addr} selected={activeAddressId === addr.id} onSelect={() => setSelectedAddressId(addr.id)} />
                  ))}
                </div>
              )}
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-2xl shadow-card p-5">
              <div className="flex items-center gap-2 mb-4">
                <CreditCard size={18} className="text-primary-500" />
                <h2 className="font-bold text-gray-900">Payment Method</h2>
              </div>

              <div className="space-y-3">
                {PAYMENT_METHODS.map((method) => (
                  <div
                    key={method.value}
                    onClick={() => !method.disabled && setPaymentMethod(method.value)}
                    className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all cursor-pointer ${
                      method.disabled ? "opacity-40 cursor-not-allowed border-gray-200" :
                      paymentMethod === method.value ? "border-primary-500 bg-primary-50" :
                      "border-gray-200 hover:border-primary-300 hover:bg-gray-50"
                    }`}
                  >
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${paymentMethod === method.value ? "bg-primary-100" : "bg-gray-100"}`}>
                      {method.icon}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 text-sm">{method.label}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{method.desc}</p>
                    </div>
                    {!method.disabled && (
                      paymentMethod === method.value
                        ? <CheckCircle size={22} className="text-primary-500 flex-shrink-0" />
                        : <div className="w-5 h-5 rounded-full border-2 border-gray-300 flex-shrink-0" />
                    )}
                  </div>
                ))}
              </div>

              {paymentMethod === "CASH_ON_DELIVERY" && (
                <div className="mt-3 flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-4 py-2.5">
                  <CheckCircle size={15} className="text-green-600 flex-shrink-0" />
                  <p className="text-xs text-green-700 font-medium">Cash on Delivery — pay when your order arrives.</p>
                </div>
              )}

              {paymentMethod === "ONLINE" && (
                <div className="mt-3 flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-xl px-4 py-2.5">
                  <CheckCircle size={15} className="text-blue-600 flex-shrink-0" />
                  <p className="text-xs text-blue-700 font-medium">You'll be taken to the secure payment screen after placing the order.</p>
                </div>
              )}
            </div>

            {/* Special Instructions */}
            <div className="bg-white rounded-2xl shadow-card p-5">
              <h2 className="font-bold text-gray-900 mb-3">Special Instructions</h2>
              <textarea
                rows={3}
                placeholder="Any special requests? e.g. extra spicy, no onions... (optional)"
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:border-primary-400 resize-none"
              />
            </div>
          </div>

          {/* ── Right: Order Summary ──────────────────────── */}
          <div className="lg:w-80 flex-shrink-0">
            <div className="bg-white rounded-2xl shadow-card p-5 sticky top-20">
              <div className="flex items-center gap-2 mb-4">
                <ShoppingBag size={18} className="text-primary-500" />
                <h2 className="font-bold text-gray-900">Order Summary</h2>
              </div>

              <div className="space-y-2 mb-4 max-h-48 overflow-y-auto scrollbar-hide">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-600 line-clamp-1 flex-1 mr-2">{item.quantity}× {item.menuItem?.name || "Item"}</span>
                    <span className="font-medium text-gray-900 flex-shrink-0">{formatCurrency(item.unitPrice * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-100 pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-gray-600"><span>Item total</span><span>{formatCurrency(subtotal)}</span></div>
                <div className="flex justify-between text-gray-600"><span>Delivery fee</span><span>{formatCurrency(DELIVERY_FEE)}</span></div>
                <div className="flex justify-between text-gray-600"><span>GST (5%)</span><span>{formatCurrency(taxAmount)}</span></div>
                <div className="border-t border-dashed border-gray-200 pt-2 flex justify-between font-bold text-base">
                  <span>Total</span>
                  <span className="text-primary-500">{formatCurrency(total)}</span>
                </div>
              </div>

              <div className="mt-3 text-xs text-gray-500 text-center">
                Paying via <span className="font-semibold text-gray-700">
                  {paymentMethod === "CASH_ON_DELIVERY" ? "Cash on Delivery" : "Online Payment"}
                </span>
              </div>

              <Button
                variant="primary"
                fullWidth
                size="lg"
                className="mt-4"
                loading={isProcessing}
                onClick={handlePlaceOrder}
                disabled={!activeAddressId || isProcessing}
              >
                {paymentMethod === "ONLINE" ? `Pay ${formatCurrency(total)}` : `Place Order · ${formatCurrency(total)}`}
              </Button>

              {!activeAddressId && (
                <p className="text-center text-xs text-red-400 mt-2">↑ Please select a delivery address first</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        onSuccess={handlePaymentSuccess}
        onFailure={handlePaymentFailure}
        paymentData={paymentData}
      />
    </MainLayout>
  );
};

export default CheckoutPage;



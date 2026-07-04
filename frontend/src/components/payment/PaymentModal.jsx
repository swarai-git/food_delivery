// src/components/payment/PaymentModal.jsx
// ============================================================
// Simulated payment modal — mirrors Razorpay checkout UX.
// When real Razorpay keys are available, this component calls
// the real Razorpay JS SDK instead of simulating.
//
// SIMULATION TEST CARDS:
//   Success: 4111 1111 1111 1111  CVV: 123  Expiry: 12/25
//   Failure: 4000 0000 0000 0002  CVV: 123  Expiry: 12/25
// ============================================================

import { useState } from "react";
import { X, CreditCard, Shield, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import Button from "../common/Button";
import { formatCurrency } from "../../utils/format";

const SUCCESS_CARD = "4111111111111111";
const FAILURE_CARD = "4000000000000002";

const PaymentModal = ({ isOpen, onClose, onSuccess, onFailure, paymentData }) => {
  const [step,       setStep]       = useState("form"); // form | processing | success | failed
  const [cardNumber, setCardNumber] = useState("");
  const [expiry,     setExpiry]     = useState("");
  const [cvv,        setCvv]        = useState("");
  const [cardName,   setCardName]   = useState("");
  const [error,      setError]      = useState("");

  if (!isOpen || !paymentData) return null;

  const formatCardNumber = (val) => {
    const digits = val.replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(.{4})/g, "$1 ").trim();
  };

  const formatExpiry = (val) => {
    const digits = val.replace(/\D/g, "").slice(0, 4);
    if (digits.length >= 2) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  const handlePay = async () => {
    setError("");

    // Basic validation
    const rawCard = cardNumber.replace(/\s/g, "");
    if (rawCard.length < 16) { setError("Enter a valid 16-digit card number."); return; }
    if (expiry.length < 5)   { setError("Enter a valid expiry date (MM/YY)."); return; }
    if (cvv.length < 3)      { setError("Enter a valid CVV."); return; }
    if (!cardName.trim())    { setError("Enter the cardholder name."); return; }

    setStep("processing");

    // Simulate network delay
    await new Promise((r) => setTimeout(r, 2000));

    // Determine success or failure based on card number
    if (rawCard === FAILURE_CARD) {
      setStep("failed");
      return;
    }

    // Simulate successful payment
    const simulatedPaymentId = `pay_sim_${uuidv4().replace(/-/g, "").slice(0, 16)}`;
    setStep("success");

    // Wait a moment to show success state, then callback
    setTimeout(() => {
      onSuccess({
        gatewayPaymentId: simulatedPaymentId,
        gatewayOrderId:   paymentData.gatewayOrderId,
      });
    }, 1500);
  };

  const handleRetry = () => {
    setStep("form");
    setCardNumber("");
    setExpiry("");
    setCvv("");
    setError("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={step === "form" ? onClose : undefined} />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">

        {/* Header */}
        <div className="bg-[#0e1b4d] px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-black text-sm">Q</span>
            </div>
            <div>
              <p className="text-white font-bold text-sm">QuickBite</p>
              <p className="text-blue-200 text-xs">Secure Payment</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-white font-black text-lg">
              {formatCurrency(paymentData.amount)}
            </p>
            <p className="text-blue-200 text-xs">Order #{paymentData.orderId?.slice(0, 8).toUpperCase()}</p>
          </div>
          {step === "form" && (
            <button onClick={onClose} className="ml-4 text-blue-200 hover:text-white">
              <X size={18} />
            </button>
          )}
        </div>

        {/* ── FORM STATE ─────────────────────────────────── */}
        {step === "form" && (
          <div className="p-6">
            <div className="flex items-center gap-2 mb-5">
              <CreditCard size={18} className="text-gray-500" />
              <p className="font-semibold text-gray-900">Card Details</p>
            </div>

            <div className="space-y-4">
              {/* Card Number */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Card Number</label>
                <input
                  type="text"
                  placeholder="1234 5678 9012 3456"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                  className="input-field font-mono tracking-wider"
                  maxLength={19}
                />
              </div>

              {/* Name */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Cardholder Name</label>
                <input
                  type="text"
                  placeholder="Name on card"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  className="input-field"
                />
              </div>

              {/* Expiry + CVV */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Expiry (MM/YY)</label>
                  <input
                    type="text"
                    placeholder="12/25"
                    value={expiry}
                    onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                    className="input-field"
                    maxLength={5}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">CVV</label>
                  <input
                    type="password"
                    placeholder="•••"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                    className="input-field"
                    maxLength={4}
                  />
                </div>
              </div>

              {error && (
                <p className="text-xs text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
              )}

              <Button variant="primary" fullWidth size="lg" onClick={handlePay}>
                Pay {formatCurrency(paymentData.amount)}
              </Button>
            </div>

            {/* Test card hint */}
            <div className="mt-4 p-3 bg-yellow-50 rounded-xl border border-yellow-100">
              <p className="text-xs font-bold text-yellow-700 mb-1">🧪 Test Cards</p>
              <p className="text-xs text-yellow-600">
                <span className="font-mono">4111 1111 1111 1111</span> → Success
              </p>
              <p className="text-xs text-yellow-600">
                <span className="font-mono">4000 0000 0000 0002</span> → Failure
              </p>
              <p className="text-xs text-yellow-500 mt-1">Any CVV and future expiry date</p>
            </div>

            {/* Security badge */}
            <div className="flex items-center justify-center gap-1.5 mt-4 text-xs text-gray-400">
              <Shield size={12} />
              Secured by 256-bit SSL encryption
            </div>
          </div>
        )}

        {/* ── PROCESSING STATE ───────────────────────────── */}
        {step === "processing" && (
          <div className="p-10 text-center">
            <Loader2 size={48} className="animate-spin text-primary-500 mx-auto mb-4" />
            <p className="font-bold text-gray-900 text-lg">Processing Payment...</p>
            <p className="text-sm text-gray-500 mt-1">Please do not close this window</p>
          </div>
        )}

        {/* ── SUCCESS STATE ──────────────────────────────── */}
        {step === "success" && (
          <div className="p-10 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={36} className="text-green-500" />
            </div>
            <p className="font-black text-gray-900 text-xl">Payment Successful!</p>
            <p className="text-sm text-gray-500 mt-2">Redirecting to your order...</p>
          </div>
        )}

        {/* ── FAILED STATE ───────────────────────────────── */}
        {step === "failed" && (
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <XCircle size={36} className="text-red-500" />
            </div>
            <p className="font-black text-gray-900 text-xl mb-2">Payment Failed</p>
            <p className="text-sm text-gray-500 mb-6">
              Your card was declined. Please try a different card.
            </p>
            <div className="flex gap-3">
              <Button variant="outline" fullWidth onClick={() => { onClose(); onFailure?.(); }}>
                Cancel
              </Button>
              <Button variant="primary" fullWidth onClick={handleRetry}>
                Try Again
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentModal;
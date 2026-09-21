// ============================================================
// src/components/payment/MockPaymentModal.jsx
// ============================================================
// A self-contained mock payment gateway modal.
// Looks and behaves like a real payment checkout.
// No external APIs — everything simulated locally.
//
// FLOW:
//  1. Modal opens with merchant info + amount
//  2. User picks payment method tab
//  3. Fills in details (UPI / Card / Bank / Wallet)
//  4. Clicks "Pay Now" → 2-3 second loading animation
//  5. 90% chance success, 10% chance failure
//  6. Success → calls onSuccess(mockPaymentId, mockOrderId)
//  7. Failure → shows error + retry button
// ============================================================

import { useState } from "react";
import {
  X, ShieldCheck, Lock, Smartphone, CreditCard,
  Building2, Wallet, ChevronRight, CheckCircle2,
  XCircle, Loader2, RefreshCw,
} from "lucide-react";

// ── Generate mock IDs ─────────────────────────────────────────
const randomChars = (len) =>
  Array.from({ length: len }, () =>
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"[Math.floor(Math.random() * 36)]
  ).join("");

const generateMockPaymentId = () => `pay_mock_${randomChars(8)}`;
const generateMockOrderId   = () => `order_mock_${randomChars(8)}`;

// ── Payment method tabs ───────────────────────────────────────
const METHODS = [
  { id: "upi",     label: "UPI",         icon: Smartphone  },
  { id: "card",    label: "Card",        icon: CreditCard  },
  { id: "netbank", label: "Net Banking", icon: Building2   },
  { id: "wallet",  label: "Wallets",     icon: Wallet      },
];

// ── UPI form ──────────────────────────────────────────────────
// ── UPI form — replace the existing UPIForm component ────────
const UPIForm = ({ value, onChange }) => {
  const [mode, setMode] = useState("id"); // "id" | "qr"
  const [timeLeft, setTimeLeft] = useState(300); // 5 min countdown

  // Countdown timer for QR
  useState(() => {
    if (mode !== "qr") return;
    const t = setInterval(() => setTimeLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [mode]);

  const mins = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const secs = String(timeLeft % 60).padStart(2, "0");

  // Mock UPI deep link — generates a real-looking scannable QR
  const mockUpiUrl = `upi://pay?pa=quickbite@upi&pn=QuickBite&am=0&cu=INR&tn=QuickBite+Order`;
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(mockUpiUrl)}&ecc=M&margin=10`;

  return (
    <div className="space-y-4">
      {/* Mode toggle */}
      <div className="flex bg-gray-100 rounded-xl p-1">
        {[
          { key: "id", label: "Enter UPI ID" },
          { key: "qr", label: "Scan QR Code" },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setMode(tab.key)}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all ${
              mode === tab.key
                ? "bg-white text-[#2d3092] shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* UPI ID entry */}
      {mode === "id" && (
        <>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">
              UPI ID
            </label>
            <input
              type="text"
              placeholder="yourname@upi"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-400 mt-1.5">
              Enter any UPI ID for demo (e.g. demo@upi)
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
              Or pay with
            </p>
            <div className="grid grid-cols-4 gap-2">
              {[
                { name: "GPay",    color: "#4285F4", letter: "G" },
                { name: "PhonePe", color: "#5F259F", letter: "P" },
                { name: "Paytm",   color: "#00B9F1", letter: "P" },
                { name: "BHIM",    color: "#FF6B35", letter: "B" },
              ].map((app) => (
                <button
                  key={app.name}
                  type="button"
                  onClick={() => onChange(`demo@${app.name.toLowerCase()}`)}
                  className="flex flex-col items-center gap-1 p-3 border border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-all"
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-black"
                    style={{ background: app.color }}
                  >
                    {app.letter}
                  </div>
                  <span className="text-[10px] text-gray-500 font-medium">{app.name}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {/* QR Code scanner */}
      {mode === "qr" && (
        <div className="flex flex-col items-center">
          {/* QR code */}
          <div className="relative border-2 border-dashed border-blue-200 rounded-2xl p-3 bg-white">
            {/* Corner decorations */}
            <div className="absolute top-2 left-2 w-5 h-5 border-t-2 border-l-2 border-[#2d3092] rounded-tl" />
            <div className="absolute top-2 right-2 w-5 h-5 border-t-2 border-r-2 border-[#2d3092] rounded-tr" />
            <div className="absolute bottom-2 left-2 w-5 h-5 border-b-2 border-l-2 border-[#2d3092] rounded-bl" />
            <div className="absolute bottom-2 right-2 w-5 h-5 border-b-2 border-r-2 border-[#2d3092] rounded-br" />

            <img
              src={qrImageUrl}
              alt="UPI QR Code"
              className="w-44 h-44 rounded-xl"
              onError={(e) => {
                // Fallback if QR API is unavailable
                e.currentTarget.style.display = "none";
                e.currentTarget.nextSibling.style.display = "flex";
              }}
            />
            {/* Fallback */}
            <div
              className="w-44 h-44 rounded-xl bg-gray-100 items-center justify-center text-gray-400 text-xs text-center p-4"
              style={{ display: "none" }}
            >
              QR unavailable — use UPI ID tab instead
            </div>
          </div>

          {/* Brand */}
          <div className="flex items-center gap-1.5 mt-3 mb-1">
            <div className="w-4 h-4 rounded bg-[#2d3092] flex items-center justify-center">
              <span className="text-white text-[8px] font-black">Q</span>
            </div>
            <span className="text-xs font-bold text-[#2d3092]">QuickBite</span>
          </div>

          {/* Countdown */}
          <div className={`flex items-center gap-1 text-xs font-semibold mt-1 ${
            timeLeft < 60 ? "text-red-500" : "text-gray-500"
          }`}>
            <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
            QR expires in {mins}:{secs}
          </div>

          <p className="text-[11px] text-gray-400 text-center mt-2 leading-relaxed">
            Open any UPI app → Scan & Pay<br/>
            Works with GPay, PhonePe, Paytm, BHIM
          </p>

          {/* Auto-success hint for demo */}
          <button
            type="button"
            onClick={() => { onChange("scanned@upi"); setMode("id"); }}
            className="mt-3 text-xs text-[#2d3092] underline underline-offset-2"
          >
            ✓ Simulate successful scan
          </button>
        </div>
      )}
    </div>
  );
};









// ── Card form ─────────────────────────────────────────────────
const CardForm = ({ data, onChange }) => (
  <div className="space-y-3">
    <div>
      <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
        Card Number
      </label>
      <input
        type="text"
        placeholder="4111 1111 1111 1111"
        maxLength={19}
        value={data.number}
        onChange={(e) => {
          const v = e.target.value.replace(/\D/g, "").slice(0, 16);
          const formatted = v.match(/.{1,4}/g)?.join(" ") || v;
          onChange({ ...data, number: formatted });
        }}
        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 tracking-widest"
      />
    </div>
    <div>
      <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
        Cardholder Name
      </label>
      <input
        type="text"
        placeholder="Name on card"
        value={data.name}
        onChange={(e) => onChange({ ...data, name: e.target.value })}
        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
      />
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
          Expiry
        </label>
        <input
          type="text"
          placeholder="MM / YY"
          maxLength={7}
          value={data.expiry}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, "").slice(0, 4);
            const formatted = v.length > 2 ? `${v.slice(0, 2)} / ${v.slice(2)}` : v;
            onChange({ ...data, expiry: formatted });
          }}
          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
          CVV
        </label>
        <input
          type="password"
          placeholder="•••"
          maxLength={4}
          value={data.cvv}
          onChange={(e) => onChange({ ...data, cvv: e.target.value.replace(/\D/g, "").slice(0, 4) })}
          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
        />
      </div>
    </div>
    <p className="text-xs text-gray-400">
      Use any card number for demo. This is a simulated payment.
    </p>
  </div>
);

// ── Net Banking form ──────────────────────────────────────────
const NetBankingForm = ({ value, onChange }) => {
  const banks = [
    { name: "State Bank of India",  code: "SBI"  },
    { name: "HDFC Bank",            code: "HDFC" },
    { name: "ICICI Bank",           code: "ICICI"},
    { name: "Axis Bank",            code: "AXIS" },
    { name: "Kotak Mahindra Bank",  code: "KMB"  },
    { name: "Punjab National Bank", code: "PNB"  },
  ];

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
        Select Your Bank
      </p>
      <div className="grid grid-cols-2 gap-2">
        {banks.map((bank) => (
          <button
            key={bank.code}
            type="button"
            onClick={() => onChange(bank.code)}
            className={`flex items-center gap-2 p-3 border-2 rounded-xl text-sm transition-all text-left ${
              value === bank.code
                ? "border-blue-500 bg-blue-50 text-blue-700 font-semibold"
                : "border-gray-200 text-gray-600 hover:border-gray-300"
            }`}
          >
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black flex-shrink-0 ${
              value === bank.code ? "bg-blue-500 text-white" : "bg-gray-100 text-gray-500"
            }`}>
              {bank.code.slice(0, 2)}
            </div>
            <span className="text-xs leading-tight">{bank.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

// ── Wallet form ───────────────────────────────────────────────
const WalletForm = ({ value, onChange }) => {
  const wallets = [
    { name: "Paytm Wallet",    color: "#00B9F1", letter: "P" },
    { name: "Amazon Pay",      color: "#FF9900", letter: "A" },
    { name: "Mobikwik",        color: "#1DBBF0", letter: "M" },
    { name: "Freecharge",      color: "#EF4444", letter: "F" },
  ];

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
        Select Wallet
      </p>
      <div className="space-y-2">
        {wallets.map((wallet) => (
          <button
            key={wallet.name}
            type="button"
            onClick={() => onChange(wallet.name)}
            className={`w-full flex items-center gap-3 p-4 border-2 rounded-xl transition-all ${
              value === wallet.name
                ? "border-blue-500 bg-blue-50"
                : "border-gray-200 hover:border-gray-300"
            }`}
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-sm flex-shrink-0"
              style={{ background: wallet.color }}
            >
              {wallet.letter}
            </div>
            <span className="font-medium text-gray-700 text-sm">{wallet.name}</span>
            {value === wallet.name && (
              <CheckCircle2 className="w-4 h-4 text-blue-500 ml-auto" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

// ── Processing screen ─────────────────────────────────────────
const ProcessingScreen = ({ amount }) => (
  <div className="flex flex-col items-center justify-center py-12 px-8 text-center">
    <div className="relative mb-6">
      <div className="w-20 h-20 rounded-full border-4 border-blue-100 border-t-blue-500 animate-spin" />
      <div className="absolute inset-0 flex items-center justify-center">
        <Lock className="w-7 h-7 text-blue-500" />
      </div>
    </div>
    <h3 className="text-lg font-bold text-gray-900 mb-2">Processing Payment</h3>
    <p className="text-sm text-gray-500 mb-1">Securely processing ₹{amount.toFixed(0)}</p>
    <p className="text-xs text-gray-400">Please do not close this window...</p>
    <div className="flex gap-1 mt-6">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="w-2 h-2 rounded-full bg-blue-400"
          style={{ animation: `bounce 1s ease-in-out ${i * 0.2}s infinite` }}
        />
      ))}
    </div>
  </div>
);

// ── Success screen ────────────────────────────────────────────
const SuccessScreen = ({ amount, paymentId }) => (
  <div className="flex flex-col items-center justify-center py-10 px-8 text-center">
    <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-5">
      <CheckCircle2 className="w-12 h-12 text-green-500" />
    </div>
    <h3 className="text-xl font-black text-gray-900 mb-1">Payment Successful!</h3>
    <p className="text-2xl font-black text-green-600 my-3">₹{amount.toFixed(0)}</p>
    <div className="bg-gray-50 rounded-xl px-4 py-3 w-full mt-2">
      <p className="text-xs text-gray-400 mb-1">Payment ID</p>
      <p className="text-sm font-mono font-bold text-gray-700">{paymentId}</p>
    </div>
    <p className="text-xs text-gray-400 mt-4">Redirecting to your order...</p>
  </div>
);

// ── Failure screen ────────────────────────────────────────────
const FailureScreen = ({ onRetry }) => (
  <div className="flex flex-col items-center justify-center py-10 px-8 text-center">
    <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mb-5">
      <XCircle className="w-12 h-12 text-red-500" />
    </div>
    <h3 className="text-xl font-black text-gray-900 mb-2">Payment Failed</h3>
    <p className="text-sm text-gray-500 mb-6">
      Your payment could not be processed. This can happen due to insufficient funds or bank issues.
    </p>
    <button
      onClick={onRetry}
      className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-xl transition-colors"
    >
      <RefreshCw className="w-4 h-4" />
      Try Again
    </button>
    <p className="text-xs text-gray-400 mt-4">
      Your order is saved. You can retry from the orders page.
    </p>
  </div>
);

// ══════════════════════════════════════════════════════════════
// MAIN MODAL COMPONENT
// ══════════════════════════════════════════════════════════════
const MockPaymentModal = ({
  isOpen,
  onClose,
  onSuccess,   // called with (mockPaymentId, mockOrderId)
  onFailure,   // called on payment failure
  amount,
  orderNumber,
  merchantName = "QuickBite",
}) => {
  const [activeMethod, setActiveMethod] = useState("upi");
  const [screen,       setScreen]       = useState("form"); // form | processing | success | failure
  const [successId,    setSuccessId]    = useState(null);

  // Form state per method
  const [upiId,   setUpiId]   = useState("");
  const [cardData, setCardData] = useState({ number: "", name: "", expiry: "", cvv: "" });
  const [bankCode, setBankCode] = useState("");
  const [walletName, setWalletName] = useState("");

  if (!isOpen) return null;

  const handlePay = async () => {
    setScreen("processing");

    // Simulate 2-3 second processing delay
    const delay = 2000 + Math.random() * 1000;
    await new Promise((r) => setTimeout(r, delay));

    // 90% success, 10% failure
    const isSuccess = Math.random() < 0.90;

    if (isSuccess) {
      const mockPaymentId = generateMockPaymentId();
      const mockOrderId   = generateMockOrderId();
      setSuccessId(mockPaymentId);
      setScreen("success");

      // Small delay to show success screen before redirecting
      setTimeout(() => {
        onSuccess(mockPaymentId, mockOrderId);
      }, 1500);
    } else {
      setScreen("failure");
      onFailure?.();
    }
  };

  const handleRetry = () => {
    setScreen("form");
    setSuccessId(null);
  };

  const isPayDisabled =
    (activeMethod === "upi"     && !upiId.trim()) ||
    (activeMethod === "card"    && (!cardData.number || !cardData.name || !cardData.expiry || !cardData.cvv)) ||
    (activeMethod === "netbank" && !bankCode) ||
    (activeMethod === "wallet"  && !walletName);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={screen === "form" ? onClose : undefined}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[95vh] flex flex-col">

        {/* ── Header ───────────────────────────────────────── */}
        <div className="bg-[#2d3092] text-white px-5 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            {/* Mock "Razorpay-style" logo area */}
            <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
              <Lock className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="font-black text-sm">{merchantName}</p>
              <p className="text-white/70 text-xs">Secure Payment Gateway</p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-black text-xl">₹{amount.toFixed(0)}</p>
            <p className="text-white/70 text-xs">Order #{orderNumber}</p>
          </div>
          {screen === "form" && (
            <button
              onClick={onClose}
              className="ml-4 p-1.5 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* ── Body ─────────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto">

          {/* Processing screen */}
          {screen === "processing" && <ProcessingScreen amount={amount} />}

          {/* Success screen */}
          {screen === "success" && <SuccessScreen amount={amount} paymentId={successId} />}

          {/* Failure screen */}
          {screen === "failure" && <FailureScreen onRetry={handleRetry} />}

          {/* Payment form */}
          {screen === "form" && (
            <div className="flex flex-col h-full">
              {/* Method tabs */}
              <div className="flex border-b border-gray-100 overflow-x-auto">
                {METHODS.map((method) => {
                  const Icon = method.icon;
                  return (
                    <button
                      key={method.id}
                      onClick={() => setActiveMethod(method.id)}
                      className={`flex-1 flex flex-col items-center gap-1 py-3 px-2 text-xs font-semibold transition-all border-b-2 flex-shrink-0 ${
                        activeMethod === method.id
                          ? "border-[#2d3092] text-[#2d3092] bg-blue-50/50"
                          : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {method.label}
                    </button>
                  );
                })}
              </div>

              {/* Form content */}
              <div className="p-5 flex-1">
                {activeMethod === "upi"     && <UPIForm     value={upiId}        onChange={setUpiId}      />}
                {activeMethod === "card"    && <CardForm    data={cardData}       onChange={setCardData}   />}
                {activeMethod === "netbank" && <NetBankingForm value={bankCode}   onChange={setBankCode}   />}
                {activeMethod === "wallet"  && <WalletForm  value={walletName}    onChange={setWalletName} />}
              </div>

              {/* Pay button */}
              <div className="p-5 pt-0 flex-shrink-0">
                <button
                  onClick={handlePay}
                  disabled={isPayDisabled}
                  className={`w-full py-4 rounded-xl font-black text-base flex items-center justify-center gap-2 transition-all ${
                    isPayDisabled
                      ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                      : "bg-[#2d3092] hover:bg-[#232580] text-white shadow-lg hover:shadow-xl"
                  }`}
                >
                  <Lock className="w-4 h-4" />
                  Pay ₹{amount.toFixed(0)}
                  <ChevronRight className="w-4 h-4" />
                </button>

                {/* Security badges */}
                <div className="flex items-center justify-center gap-4 mt-3">
                  <div className="flex items-center gap-1 text-[10px] text-gray-400">
                    <ShieldCheck className="w-3 h-3 text-green-500" />
                    256-bit SSL
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-gray-400">
                    <Lock className="w-3 h-3 text-blue-500" />
                    Secure & Encrypted
                  </div>
                </div>

                <p className="text-center text-[10px] text-gray-300 mt-2">
                  🎭 This is a simulated payment for demo purposes
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bounce animation */}
      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); opacity: 0.4; }
          50%       { transform: translateY(-6px); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default MockPaymentModal;

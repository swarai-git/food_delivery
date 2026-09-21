// ============================================================
// src/hooks/usePayment.js — Mock Payment Version
// ============================================================
// REPLACES the real Razorpay SDK version entirely.
// Uses MockPaymentModal instead of window.Razorpay.
// All logic is self-contained — no external dependencies.
// ============================================================

import { useState }                      from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate }                   from "react-router-dom";
import toast                             from "react-hot-toast";
import { getPaymentHistory, getPaymentByOrderId } from "../api/payment.api";
import api from "../api/axiosInstance";

// ── Mock verify API call ──────────────────────────────────────
const mockVerifyPayment = async ({ orderId, mockPaymentId, mockOrderId }) => {
  const { data } = await api.post("/payments/mock-verify", {
    orderId,
    mockPaymentId,
    mockOrderId,
    paymentMethod: "ONLINE",
  });
  return data.data;
};

// ─────────────────────────────────────────────────────────────
// useMockPaymentCheckout
// Main hook — manages modal state + payment verification flow.
// Returns: { openCheckout, isModalOpen, modalProps }
//
// HOW TO USE IN CheckoutPage:
//   const { openCheckout, isModalOpen, modalProps } = useMockPaymentCheckout();
//
//   <MockPaymentModal isOpen={isModalOpen} {...modalProps} />
//   <button onClick={() => openCheckout({ orderId, amount, userDetails })}>Pay</button>
// ─────────────────────────────────────────────────────────────
export const useMockPaymentCheckout = () => {
  const queryClient = useQueryClient();
  const navigate    = useNavigate();

  // Modal open/close state
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Pending order info (set when modal opens)
  const [pendingOrder, setPendingOrder] = useState(null);

  const { mutateAsync: verifyPayment, isPending: isVerifying } = useMutation({
    mutationFn: mockVerifyPayment,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["cart"]   });
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      toast.success("Payment successful! Waiting for restaurant to accept. 🎉");
      navigate(`/orders/${data.orderId}`);
    },
    onError: () => {
      toast.error("Payment verification failed. Please contact support.");
    },
  });

  // Called by CheckoutPage to open the modal
  const openCheckout = ({ orderId, amount, orderNumber, userDetails }) => {
    setPendingOrder({ orderId, amount, orderNumber, userDetails });
    setIsModalOpen(true);
  };

  // Called by MockPaymentModal on success
  const handleSuccess = async (mockPaymentId, mockOrderId) => {
    if (!pendingOrder) return;

    try {
      await verifyPayment({
        orderId:      pendingOrder.orderId,
        mockPaymentId,
        mockOrderId,
      });
    } finally {
      setIsModalOpen(false);
      setPendingOrder(null);
    }
  };

  // Called by MockPaymentModal on failure
  const handleFailure = () => {
    // Keep modal open so user can retry
    toast.error("Payment failed. Please try again.");
  };

  // Called when user closes the modal
  const handleClose = () => {
    setIsModalOpen(false);
    if (pendingOrder) {
      toast("Payment cancelled. Your order is saved — you can pay from your orders page.", {
        icon: "ℹ️",
      });
      // Navigate to order so user can retry later
      navigate(`/orders/${pendingOrder.orderId}`);
      setPendingOrder(null);
    }
  };

  // Props to spread onto <MockPaymentModal />
  const modalProps = {
    amount:      pendingOrder?.amount ?? 0,
    orderNumber: pendingOrder?.orderNumber ?? "",
    onSuccess:   handleSuccess,
    onFailure:   handleFailure,
    onClose:     handleClose,
  };

  return {
    openCheckout,
    isModalOpen,
    modalProps,
    isVerifying,
  };
};

// ─────────────────────────────────────────────────────────────
// usePaymentHistory — /payment-history page
// ─────────────────────────────────────────────────────────────
export const usePaymentHistory = ({ page = 1, limit = 10 } = {}) =>
  useQuery({
    queryKey:        ["payments", "history", page],
    queryFn:         () => getPaymentHistory({ page, limit }),
    keepPreviousData: true,
  });

// ─────────────────────────────────────────────────────────────
// usePaymentByOrderId — OrderDetailPage payment section
// ─────────────────────────────────────────────────────────────
export const usePaymentByOrderId = (orderId) =>
  useQuery({
    queryKey: ["payments", "order", orderId],
    queryFn:  () => getPaymentByOrderId(orderId),
    enabled:  !!orderId,
  });

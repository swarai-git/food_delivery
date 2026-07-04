// ============================================================
// src/config/razorpay.js — Razorpay SDK Singleton
// ============================================================
// WHY SINGLETON: Same pattern as your Prisma client.
// One instance shared across the entire app — no
// re-initialization on every request.
//
// WHY GUARD ON STARTUP: If keys are missing, fail loudly
// at boot time rather than silently failing on first payment.
// ============================================================

import Razorpay from "razorpay";

if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
  throw new Error(
    "[Razorpay] RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must be set in .env\n" +
    "Get your keys from: https://dashboard.razorpay.com/app/keys"
  );
}

const razorpay = new Razorpay({
  key_id:     process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

export default razorpay;

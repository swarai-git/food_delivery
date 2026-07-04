// ============================================================
// src/utils/asyncHandler.js — Async controller wrapper
// ============================================================
// WHY: Every async Express controller needs a try/catch block
// to forward errors to the next() error middleware. Without
// this, an unhandled promise rejection crashes the process.
// This wrapper eliminates that boilerplate from every single
// controller function — write your logic, errors auto-forward.
//
// Usage:
//   router.get("/", asyncHandler(async (req, res) => {
//     const data = await someAsyncOperation(); // errors auto-caught
//     res.json(data);
//   }));
// ============================================================

const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

export default asyncHandler;
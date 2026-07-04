// ============================================================
// src/middleware/validate.js — Validation result handler
// ============================================================
// WHY: express-validator decorates the request with errors but
// doesn't stop execution automatically. This middleware checks
// for validation errors and short-circuits with a 422 response
// before the request reaches the controller.
//
// Usage (route file):
//   import { body } from "express-validator";
//   import validate from "../middleware/validate.js";
//
//   router.post("/register",
//     body("email").isEmail().normalizeEmail(),
//     body("password").isLength({ min: 8 }),
//     validate,          // <-- this middleware fires here
//     authController.register
//   );
// ============================================================

import { validationResult } from "express-validator";
import { sendError } from "../utils/apiResponse.js";
import { HTTP_STATUS } from "../config/constants.js";

const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // Format errors into a clean array: [{ field, message }]
    const formattedErrors = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));

    return sendError(
      res,
      HTTP_STATUS.UNPROCESSABLE,
      "Validation failed. Please check your input.",
      formattedErrors
    );
  }

  next();
};

export default validate;
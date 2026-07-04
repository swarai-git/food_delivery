// ============================================================
// src/modules/users/user.routes.js
// All routes require authentication — these are self-service
// endpoints. A user can only manage their own data.
// ============================================================

import { Router } from "express";
import * as userController from "./user.controller.js";
import { authenticate } from "../../middleware/auth.js";
import validate from "../../middleware/validate.js";
import {
  updateProfileValidator,
  changePasswordValidator,
  addAddressValidator,
  updateAddressValidator,
} from "../../validators/user.validators.js";
import { body } from "express-validator";

const router = Router();

// All user routes require login
router.use(authenticate);

// ─── Profile ──────────────────────────────────────────────────
router.get("/profile", userController.getProfile);
router.patch("/profile", updateProfileValidator, validate, userController.updateProfile);

// ─── Password & Account ───────────────────────────────────────
router.patch(
  "/change-password",
  changePasswordValidator,
  validate,
  userController.changePassword
);

router.delete(
  "/account",
  [body("password").notEmpty().withMessage("Password confirmation is required.")],
  validate,
  userController.deactivateAccount
);

// ─── Addresses ────────────────────────────────────────────────
router.get("/addresses", userController.getAddresses);

router.post(
  "/addresses",
  addAddressValidator,
  validate,
  userController.addAddress
);

router.patch(
  "/addresses/:addressId",
  updateAddressValidator,
  validate,
  userController.updateAddress
);

router.delete("/addresses/:addressId", userController.deleteAddress);

router.patch(
  "/addresses/:addressId/set-default",
  userController.setDefaultAddress
);

export default router;
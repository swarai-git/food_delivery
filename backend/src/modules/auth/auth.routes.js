
import { Router } from "express";
import * as authController from "./auth.controller.js";
import { authenticate } from "../../middleware/auth.js";
import validate from "../../middleware/validate.js";
import {
  registerValidator,
  loginValidator,
} from "../../validators/auth.validators.js";

const router = Router();

// Public routes — no authentication required
router.post("/register", registerValidator, validate, authController.register);
router.post("/login", loginValidator, validate, authController.login);
router.post("/refresh", authController.refreshToken);
router.post("/verify-email", authController.verifyEmail);
router.post("/resend-verification", authController.resendVerificationEmail);

// Protected routes — must be logged in
router.post("/logout", authenticate, authController.logout);
router.get("/me", authenticate, authController.getMe);

export default router;
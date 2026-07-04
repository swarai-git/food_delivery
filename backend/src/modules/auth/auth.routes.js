// ============================================================
// src/modules/auth/auth.routes.js — Auth route definitions
// ============================================================
// WHY MODULE-LEVEL ROUTES: Each module owns its routes.
// The central router (src/routes/index.js) just mounts them.
// This means adding a new module = add one line in the index.
// ============================================================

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

// Protected routes — must be logged in
router.post("/logout", authenticate, authController.logout);
router.get("/me", authenticate, authController.getMe);

export default router;
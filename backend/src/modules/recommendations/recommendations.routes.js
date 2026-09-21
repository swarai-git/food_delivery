import express from "express";
import { getRecommendations } from "./recommendations.controller.js";
import jwt from "jsonwebtoken";

const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    try {
      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
    } catch (e) {
      // Ignored for optional auth
    }
  }
  next();
};

const router = express.Router();

router.post("/ai", optionalAuth, getRecommendations);

export default router;

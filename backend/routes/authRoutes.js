import express from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import {
  forgotPassword,
  getCsrfToken,
  getCurrentUser,
  login,
  logout,
  register,
  resetPassword,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validateZod } from "../middleware/validateMiddleware.js";

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again later.",
  },
});

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(80),
  email: z.string().trim().email("Please provide a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128),
});

const loginSchema = z.object({
  email: z.string().trim().email("Please provide a valid email address."),
  password: z.string().min(1, "Password is required."),
});

const forgotSchema = z.object({
  email: z.string().trim().email("Please provide a valid email address."),
});

const resetSchema = z.object({
  token: z.string().min(10, "Reset token is required."),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128),
});

router.get("/csrf-token", getCsrfToken);
router.post("/register", authLimiter, validateZod(registerSchema), register);
router.post("/login", authLimiter, validateZod(loginSchema), login);
router.post("/logout", logout);
router.get("/me", protect, getCurrentUser);
router.post("/forgot-password", authLimiter, validateZod(forgotSchema), forgotPassword);
router.post("/reset-password", authLimiter, validateZod(resetSchema), resetPassword);

export default router;

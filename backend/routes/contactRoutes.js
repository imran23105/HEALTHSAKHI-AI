import express from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { submitContactMessage } from "../controllers/contactController.js";
import { optionalAuth } from "../middleware/authMiddleware.js";
import { validateZod } from "../middleware/validateMiddleware.js";

const router = express.Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many contact submissions. Please try again later.",
  },
});

const contactSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(100),
  email: z.string().trim().email("Please provide a valid email address."),
  topic: z.string().trim().max(80).optional(),
  message: z.string().trim().min(10, "Message must be at least 10 characters.").max(3000),
});

router.post("/", contactLimiter, optionalAuth, validateZod(contactSchema), submitContactMessage);

export default router;

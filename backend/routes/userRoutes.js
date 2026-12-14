import express from "express";
import { z } from "zod";
import {
  deleteUserAccount,
  getMyAccount,
  getUserProfile,
  updateUserProfile,
  updateUserSettings,
} from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validateZod } from "../middleware/validateMiddleware.js";

const router = express.Router();

const updateProfileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(80).optional(),
  ageRange: z.string().trim().max(30).optional(),
  allergies: z.array(z.string().trim().max(60)).max(30).optional(),
  healthPreferences: z.array(z.string().trim().max(80)).max(20).optional(),
  activityLevel: z.enum(["sedentary", "light", "moderate", "active"]).optional(),
  dietaryPreferences: z.array(z.string().trim().max(60)).max(20).optional(),
  healthConcerns: z.array(z.string().trim().max(100)).max(20).optional(),
});

const updateSettingsSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  emailReminders: z.boolean().optional(),
  weeklyDigest: z.boolean().optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8).max(128).optional(),
});

const deleteAccountSchema = z.object({
  password: z.string().min(1, "Password confirmation is required."),
});

router.use(protect);

router.get("/me", getMyAccount);
router.get("/profile", getUserProfile);
router.put("/profile", validateZod(updateProfileSchema), updateUserProfile);
router.put("/settings", validateZod(updateSettingsSchema), updateUserSettings);
router.delete("/account", validateZod(deleteAccountSchema), deleteUserAccount);

export default router;

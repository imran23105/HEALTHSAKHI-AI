import express from "express";
import { z } from "zod";
import {
  createExercisePlan,
  deleteExercisePlan,
  getDashboardSummary,
  getExercisePlans,
  getHealthProfile,
  getNutritionArticles,
  getPublishedArticleById,
  getPublishedArticles,
  getPublishedConditionBySlugOrId,
  getPublishedConditions,
  toggleExerciseCompletion,
  updateExercisePlan,
  upsertHealthProfile,
} from "../controllers/healthController.js";
import { protect, verifyOwnership } from "../middleware/authMiddleware.js";
import { validateZod } from "../middleware/validateMiddleware.js";
import ExercisePlan from "../models/ExercisePlan.js";

const router = express.Router();

const profileSchema = z.object({
  ageRange: z.string().trim().max(30).optional(),
  allergies: z.array(z.string().trim().max(60)).max(30).optional(),
  healthPreferences: z.array(z.string().trim().max(80)).max(20).optional(),
  activityLevel: z.enum(["sedentary", "light", "moderate", "active"]).optional(),
  dietaryPreferences: z.array(z.string().trim().max(60)).max(20).optional(),
  healthConcerns: z.array(z.string().trim().max(100)).max(20).optional(),
});

const exerciseSchema = z.object({
  title: z.string().trim().min(2, "Routine title is required.").max(160),
  category: z
    .enum(["Walking", "Strength", "Stretching", "Recovery", "Cardio", "Mobility", "Other"])
    .optional(),
  difficulty: z.enum(["Beginner", "Moderate", "Advanced"]).optional(),
  duration: z.string().trim().max(40).optional(),
  intensity: z.string().trim().max(40).optional(),
  schedule: z.string().trim().max(80).optional(),
  targetSessionsPerWeek: z.coerce.number().int().min(1).max(14).optional(),
  notes: z.string().trim().max(500).optional(),
});

// Public educational endpoints
router.get("/conditions", getPublishedConditions);
router.get("/conditions/:slug", getPublishedConditionBySlugOrId);
router.get("/articles", getPublishedArticles);
router.get("/articles/:id", getPublishedArticleById);
router.get("/nutrition", getNutritionArticles);

// Authenticated user wellness endpoints
router.get("/dashboard", protect, getDashboardSummary);
router.get("/profile", protect, getHealthProfile);
router.put("/profile", protect, validateZod(profileSchema), upsertHealthProfile);

router.get("/exercises", protect, getExercisePlans);
router.post("/exercises", protect, validateZod(exerciseSchema), createExercisePlan);
router.put(
  "/exercises/:id",
  protect,
  verifyOwnership(ExercisePlan),
  validateZod(exerciseSchema.partial()),
  updateExercisePlan
);
router.patch(
  "/exercises/:id/complete",
  protect,
  verifyOwnership(ExercisePlan),
  toggleExerciseCompletion
);
router.delete("/exercises/:id", protect, verifyOwnership(ExercisePlan), deleteExercisePlan);

export default router;

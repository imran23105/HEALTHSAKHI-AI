import express from "express";
import { z } from "zod";
import {
  createAdminArticle,
  createAdminChallenge,
  createAdminCondition,
  deleteAdminArticle,
  deleteAdminChallenge,
  deleteAdminCondition,
  getAdminArticles,
  getAdminChallenges,
  getAdminConditions,
  getAdminContacts,
  getAdminLogs,
  getAdminStats,
  getAdminUsers,
  toggleArticlePublish,
  toggleChallengePublish,
  toggleConditionPublish,
  updateAdminArticle,
  updateAdminChallenge,
  updateAdminCondition,
  updateAdminContactStatus,
  updateAdminUser,
} from "../controllers/adminController.js";
import { protect, requireAdmin } from "../middleware/authMiddleware.js";
import { validateObjectIdParam, validateZod } from "../middleware/validateMiddleware.js";

const router = express.Router();

const userUpdateSchema = z.object({
  role: z.enum(["user", "admin"]).optional(),
  isActive: z.boolean().optional(),
  status: z.enum(["active", "inactive", "suspended"]).optional(),
});

const publishSchema = z.object({
  published: z.boolean().optional(),
});

const conditionSchema = z.object({
  title: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(180).optional(),
  category: z.string().trim().max(80).optional(),
  description: z.string().trim().min(5).max(4000).optional(),
  summary: z.string().trim().min(5).max(4000).optional(),
  overview: z.string().trim().max(4000).optional(),
  symptoms: z.array(z.string().trim()).optional(),
  riskFactors: z.array(z.string().trim()).optional(),
  diagnosticInfo: z.array(z.string().trim()).optional(),
  lifestyleGuidance: z.array(z.string().trim()).optional(),
  nutrition: z.array(z.string().trim()).optional(),
  exercise: z.array(z.string().trim()).optional(),
  sleepAndStress: z.array(z.string().trim()).optional(),
  treatmentOverview: z.array(z.string().trim()).optional(),
  whenToSeekAttention: z.array(z.string().trim()).optional(),
  references: z
    .array(
      z.object({
        title: z.string().trim(),
        source: z.string().trim().optional(),
        url: z.string().trim().optional(),
      })
    )
    .optional(),
  published: z.boolean().optional(),
  reviewStatus: z.enum(["draft", "in_review", "approved", "archived"]).optional(),
  reviewNote: z.string().trim().max(200).optional(),
});

const articleSchema = z.object({
  title: z.string().trim().min(2).max(200),
  slug: z.string().trim().max(220).optional(),
  category: z.string().trim().min(2).max(80),
  tags: z.array(z.string().trim()).optional(),
  summary: z.string().trim().max(600).optional(),
  content: z.string().trim().optional(),
  mealHighlights: z.array(z.string().trim()).optional(),
  allergyConsiderations: z.array(z.string().trim()).optional(),
  readTime: z.string().trim().max(30).optional(),
  references: z
    .array(
      z.object({
        title: z.string().trim(),
        source: z.string().trim().optional(),
        url: z.string().trim().optional(),
      })
    )
    .optional(),
  published: z.boolean().optional(),
  publishedAt: z.coerce.date().optional(),
  status: z.enum(["draft", "published"]).optional(),
  reviewStatus: z.enum(["draft", "in_review", "approved"]).optional(),
  reviewNote: z.string().trim().max(200).optional(),
});

const challengeSchema = z.object({
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().min(5).max(1000),
  duration: z.coerce.number().int().min(1).max(365).optional(),
  target: z.coerce.number().int().min(1).max(365).optional(),
  difficulty: z.string().trim().optional(),
  category: z.string().trim().min(2).max(60),
  published: z.boolean().optional(),
});

const contactStatusSchema = z.object({
  status: z.enum(["new", "reviewed", "resolved"]),
});

router.use(protect, requireAdmin);

router.get("/stats", getAdminStats);
router.get("/logs", getAdminLogs);

router.get("/users", getAdminUsers);
router.patch("/users/:id", validateObjectIdParam("id"), validateZod(userUpdateSchema), updateAdminUser);

router.get("/conditions", getAdminConditions);
router.post("/conditions", validateZod(conditionSchema), createAdminCondition);
router.put(
  "/conditions/:id",
  validateObjectIdParam("id"),
  validateZod(conditionSchema.partial()),
  updateAdminCondition
);
router.patch(
  "/conditions/:id/publish",
  validateObjectIdParam("id"),
  validateZod(publishSchema),
  toggleConditionPublish
);
router.delete("/conditions/:id", validateObjectIdParam("id"), deleteAdminCondition);

router.get("/articles", getAdminArticles);
router.post("/articles", validateZod(articleSchema), createAdminArticle);
router.put(
  "/articles/:id",
  validateObjectIdParam("id"),
  validateZod(articleSchema.partial()),
  updateAdminArticle
);
router.patch(
  "/articles/:id/publish",
  validateObjectIdParam("id"),
  validateZod(publishSchema),
  toggleArticlePublish
);
router.delete("/articles/:id", validateObjectIdParam("id"), deleteAdminArticle);

router.get("/challenges", getAdminChallenges);
router.post("/challenges", validateZod(challengeSchema), createAdminChallenge);
router.put(
  "/challenges/:id",
  validateObjectIdParam("id"),
  validateZod(challengeSchema.partial()),
  updateAdminChallenge
);
router.patch(
  "/challenges/:id/publish",
  validateObjectIdParam("id"),
  validateZod(publishSchema),
  toggleChallengePublish
);
router.delete("/challenges/:id", validateObjectIdParam("id"), deleteAdminChallenge);

router.get("/contacts", getAdminContacts);
router.patch(
  "/contacts/:id",
  validateObjectIdParam("id"),
  validateZod(contactStatusSchema),
  updateAdminContactStatus
);

export default router;

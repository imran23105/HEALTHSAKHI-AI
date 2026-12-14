import express from "express";
import { z } from "zod";
import {
  analyzeHealthInput,
  analyzeMedia,
  analyzeText,
  analyzeUrl,
  deleteAnalysisById,
  getAnalysisById,
  getAnalysisHistory,
} from "../controllers/factCheckController.js";
import { protect, verifyOwnership } from "../middleware/authMiddleware.js";
import { uploadMedia } from "../middleware/uploadMiddleware.js";
import { validateZod } from "../middleware/validateMiddleware.js";
import Analysis from "../models/Analysis.js";

const router = express.Router();

const textSchema = z.object({
  claim: z.string().trim().min(10, "Claim text must be at least 10 characters.").max(5000),
});

const urlSchema = z.object({
  url: z.string().trim().url("Please provide a valid URL."),
});

router.use(protect);

// Primary Phase 6 unified endpoint
router.post("/analyze", uploadMedia.single("file"), analyzeHealthInput);

// Granular endpoints
router.post("/analyze-text", validateZod(textSchema), analyzeText);
router.post("/analyze-url", validateZod(urlSchema), analyzeUrl);
router.post("/analyze-media", uploadMedia.single("file"), analyzeMedia);

router.get("/history", getAnalysisHistory);
router.get("/:id", verifyOwnership(Analysis), getAnalysisById);
router.delete("/history/:id", verifyOwnership(Analysis), deleteAnalysisById);
router.delete("/:id", verifyOwnership(Analysis), deleteAnalysisById);

export default router;

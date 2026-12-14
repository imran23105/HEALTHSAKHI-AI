import express from "express";
import {
  getAchievements,
  getChallengeById,
  getChallenges,
  getMyChallengeProgress,
  startChallenge,
  updateChallengeProgress,
} from "../controllers/challengeController.js";
import { optionalAuth, protect } from "../middleware/authMiddleware.js";
import { validateObjectIdParam } from "../middleware/validateMiddleware.js";

const router = express.Router();

router.get("/", optionalAuth, getChallenges);
router.get("/my-progress", protect, getMyChallengeProgress);
router.get("/achievements", protect, getAchievements);
router.get("/:id", optionalAuth, validateObjectIdParam("id"), getChallengeById);

// Phase 9 primary endpoints
router.post("/:id/start", protect, validateObjectIdParam("id"), startChallenge);
router.patch("/:id/progress", protect, validateObjectIdParam("id"), updateChallengeProgress);

// Compatibility aliases
router.post("/:id/join", protect, validateObjectIdParam("id"), startChallenge);
router.post("/:id/complete", protect, validateObjectIdParam("id"), updateChallengeProgress);

export default router;

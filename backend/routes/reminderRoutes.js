import express from "express";
import { z } from "zod";
import {
  completeReminder,
  createReminder,
  deleteReminder,
  exportReminderIcs,
  getReminderById,
  getReminders,
  updateReminder,
} from "../controllers/reminderController.js";
import { protect, verifyOwnership } from "../middleware/authMiddleware.js";
import { validateZod } from "../middleware/validateMiddleware.js";
import Reminder from "../models/Reminder.js";

const router = express.Router();

const reminderSchema = z.object({
  title: z.string().trim().min(2, "Reminder title is required.").max(160),
  type: z
    .enum([
      "medication",
      "exercise",
      "water",
      "sleep",
      "doctor_appointment",
      "general_wellness",
      "hydration",
      "movement",
      "nutrition",
      "checkup",
      "other",
    ])
    .optional(),
  instructions: z.string().trim().max(400).optional(),
  date: z.coerce.date().optional(),
  time: z.string().trim().min(1, "Time is required.").max(20),
  repeatFrequency: z.enum(["once", "daily", "weekdays", "weekly"]).optional(),
  completed: z.boolean().optional(),
});

const completeSchema = z.object({
  completed: z.boolean().optional(),
});

router.use(protect);

router.get("/", getReminders);
router.post("/", validateZod(reminderSchema), createReminder);
router.get("/:id", verifyOwnership(Reminder), getReminderById);
router.get("/:id/ics", verifyOwnership(Reminder), exportReminderIcs);
router.put(
  "/:id",
  verifyOwnership(Reminder),
  validateZod(reminderSchema.partial()),
  updateReminder
);
router.patch(
  "/:id/complete",
  verifyOwnership(Reminder),
  validateZod(completeSchema),
  completeReminder
);
router.patch(
  "/:id",
  verifyOwnership(Reminder),
  validateZod(reminderSchema.partial()),
  updateReminder
);
router.delete("/:id", verifyOwnership(Reminder), deleteReminder);

export default router;

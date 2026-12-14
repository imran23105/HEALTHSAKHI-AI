import Reminder from "../models/Reminder.js";
import User from "../models/User.js";
import { sendTransactionalEmail } from "./emailService.js";
import logger from "../utils/logger.js";

const parseTimeToMinutes = (timeStr = "") => {
  const match = String(timeStr).trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
  if (!match) return null;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridiem = match[3]?.toUpperCase();

  if (meridiem === "PM" && hours < 12) hours += 12;
  if (meridiem === "AM" && hours === 12) hours = 0;

  return hours * 60 + minutes;
};

/**
 * Checks due reminders in MongoDB and dispatches notifications via configured channels
 * (e.g., transactional email) so reminders work even when no browser tab is open.
 */
export const processDueReminders = async () => {
  const now = new Date();
  const todayIso = now.toISOString().slice(0, 10);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  const candidates = await Reminder.find({
    completed: false,
    $or: [
      { lastNotifiedAt: { $exists: false } },
      { lastNotifiedAt: null },
      { lastNotifiedAt: { $lt: new Date(todayIso) } },
    ],
  }).limit(100);

  for (const rem of candidates) {
    const remDateIso = rem.date ? new Date(rem.date).toISOString().slice(0, 10) : todayIso;
    if (rem.repeatFrequency === "once" && remDateIso !== todayIso) continue;
    if (rem.repeatFrequency === "weekdays" && [0, 6].includes(now.getDay())) continue;

    const targetMinutes = parseTimeToMinutes(rem.time);
    if (targetMinutes === null || nowMinutes < targetMinutes || nowMinutes - targetMinutes > 15) {
      continue;
    }

    const user = await User.findById(rem.userId);
    if (!user || !user.isActive || !user.notificationPreferences?.emailReminders) {
      continue;
    }

    const delivery = await sendTransactionalEmail({
      to: user.email,
      subject: `Arogya Guard Reminder: ${rem.title}`,
      text: [
        `Reminder: ${rem.title}`,
        `Category: ${rem.type}`,
        `Scheduled Time: ${rem.time}`,
        rem.instructions ? `Instructions: ${rem.instructions}` : "",
        "",
        rem.type === "medication"
          ? "Note: Follow the exact medication schedule provided by your prescriber or pharmacist."
          : "Arogya Guard Wellness Reminder",
      ]
        .filter(Boolean)
        .join("\n"),
    });

    if (delivery.sent) {
      rem.lastNotifiedAt = now;
      await rem.save();
    }
  }
};

let schedulerTimer = null;

export const startReminderScheduler = () => {
  if (schedulerTimer || process.env.NODE_ENV === "test") return;

  schedulerTimer = setInterval(() => {
    processDueReminders().catch((err) => {
      logger.warn("Reminder scheduler cycle encountered an error", { message: err.message });
    });
  }, 60 * 1000);

  logger.info("Server-side reminder scheduler initialized (60s interval)");
};

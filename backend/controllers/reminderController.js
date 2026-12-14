import Reminder from "../models/Reminder.js";
import asyncHandler from "../utils/asyncHandler.js";

const to24Hour = (timeStr = "09:00") => {
  const match = String(timeStr).trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
  if (!match) return { hours: "09", minutes: "00" };
  let h = Number(match[1]);
  const m = String(Number(match[2])).padStart(2, "0");
  const meridiem = match[3]?.toUpperCase();
  if (meridiem === "PM" && h < 12) h += 12;
  if (meridiem === "AM" && h === 12) h = 0;
  return { hours: String(h).padStart(2, "0"), minutes: m };
};

export const getReminders = asyncHandler(async (req, res) => {
  const filter = { userId: req.user._id };
  if (req.query.type && req.query.type !== "all") {
    filter.type = req.query.type;
  }
  if (req.query.completed === "true") filter.completed = true;
  if (req.query.completed === "false") filter.completed = false;

  const items = await Reminder.find(filter).sort({ completed: 1, date: 1, createdAt: -1 });
  const upcoming = items.filter((r) => !r.completed);
  const history = items.filter((r) => r.completed || (r.completionHistory?.length || 0) > 0);

  res.status(200).json({
    success: true,
    count: items.length,
    items,
    upcoming,
    history,
  });
});

export const createReminder = asyncHandler(async (req, res) => {
  const reminder = await Reminder.create({
    ...req.body,
    userId: req.user._id,
  });

  res.status(201).json({
    success: true,
    ...reminder.toJSON(),
  });
});

export const getReminderById = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    item: req.resource,
  });
});

export const updateReminder = asyncHandler(async (req, res) => {
  Object.assign(req.resource, req.body);
  await req.resource.save();

  res.status(200).json({
    success: true,
    ...req.resource.toJSON(),
  });
});

export const completeReminder = asyncHandler(async (req, res) => {
  const nextCompleted =
    typeof req.body?.completed === "boolean" ? req.body.completed : !req.resource.completed;

  req.resource.completed = nextCompleted;
  if (nextCompleted) {
    const now = new Date();
    req.resource.completedAt = now;
    req.resource.completionHistory.push(now);
  } else {
    req.resource.completedAt = undefined;
  }

  await req.resource.save();

  res.status(200).json({
    success: true,
    ...req.resource.toJSON(),
  });
});

export const exportReminderIcs = asyncHandler(async (req, res) => {
  const rem = req.resource;
  const baseDate = rem.date ? new Date(rem.date) : new Date();
  const datePart = baseDate.toISOString().slice(0, 10).replace(/-/g, "");
  const { hours, minutes } = to24Hour(rem.time);
  const dtStart = `${datePart}T${hours}${minutes}00`;

  const rruleMap = {
    daily: "RRULE:FREQ=DAILY",
    weekdays: "RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR",
    weekly: "RRULE:FREQ=WEEKLY",
  };

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Arogya Guard//Smart Reminders//EN",
    "BEGIN:VEVENT",
    `UID:${rem._id}@healthsakhi.local`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
    `DTSTART:${dtStart}`,
    `SUMMARY:${rem.title}`,
    `DESCRIPTION:${rem.instructions || `Arogya Guard ${rem.type} reminder`}`,
    ...(rruleMap[rem.repeatFrequency] ? [rruleMap[rem.repeatFrequency]] : []),
    "BEGIN:VALARM",
    "TRIGGER:-PT0M",
    "ACTION:DISPLAY",
    `DESCRIPTION:${rem.title}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  res.setHeader("Content-Type", "text/calendar; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="reminder-${rem._id}.ics"`);
  res.status(200).send(lines.join("\r\n"));
});

export const deleteReminder = asyncHandler(async (req, res) => {
  await req.resource.deleteOne();
  res.status(200).json({
    success: true,
    message: "Reminder deleted.",
  });
});

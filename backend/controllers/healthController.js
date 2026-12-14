import mongoose from "mongoose";
import Analysis from "../models/Analysis.js";
import ExercisePlan from "../models/ExercisePlan.js";
import HealthArticle from "../models/HealthArticle.js";
import HealthCondition from "../models/HealthCondition.js";
import HealthProfile from "../models/HealthProfile.js";
import ProductAnalysis from "../models/ProductAnalysis.js";
import Reminder from "../models/Reminder.js";
import UserChallenge from "../models/UserChallenge.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { escapeRegex } from "../utils/sanitize.js";

const DAILY_ACTIVITY_SUGGESTIONS = [
  {
    id: "sug-walking",
    title: "Brisk Daily Walk",
    category: "Walking",
    difficulty: "Beginner",
    duration: "20–30 min",
    intensity: "Low–Moderate",
    schedule: "Daily",
    targetSessionsPerWeek: 5,
    notes: "Steady conversational pace outdoors or after main meals to support glucose and heart health.",
  },
  {
    id: "sug-strength",
    title: "Bodyweight Strength Foundations",
    category: "Strength",
    difficulty: "Moderate",
    duration: "25 min",
    intensity: "Moderate",
    schedule: "Tue, Thu, Sat",
    targetSessionsPerWeek: 3,
    notes: "Chair squats, wall/incline push-ups, glute bridges, and band rows focusing on controlled form.",
  },
  {
    id: "sug-stretching",
    title: "Desk & Morning Mobility Stretching",
    category: "Stretching",
    difficulty: "Beginner",
    duration: "15 min",
    intensity: "Gentle",
    schedule: "Daily",
    targetSessionsPerWeek: 5,
    notes: "Neck/shoulder rolls, cat-cow spine mobility, hip flexor stretch, and calf lengthening.",
  },
  {
    id: "sug-recovery",
    title: "Active Recovery & Breathing Reset",
    category: "Recovery",
    difficulty: "Beginner",
    duration: "15 min",
    intensity: "Gentle",
    schedule: "Sun",
    targetSessionsPerWeek: 2,
    notes: "Unrushed stroll paired with slow diaphragmatic breathing to support muscle recovery and sleep.",
  },
];

export const getDashboardSummary = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const today = new Date();
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setUTCHours(0, 0, 0, 0);
  sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 6);

  const dayBuckets = [];
  const dayMap = new Map();
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(sevenDaysAgo);
    d.setUTCDate(sevenDaysAgo.getUTCDate() + i);
    const key = d.toISOString().slice(0, 10);
    const entry = {
      day: d.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" }),
      date: key,
      checks: 0,
      habits: 0,
    };
    dayBuckets.push(entry);
    dayMap.set(key, entry);
  }

  const [
    factCount,
    productCount,
    activeRemindersCount,
    activeChallengesCount,
    recentAnalyses,
    recentProducts,
    reminders,
    userChallenges,
    weeklyAnalyses,
    weeklyProducts,
    exercisePlans,
    allUserReminders,
    allUserChallenges,
  ] = await Promise.all([
    Analysis.countDocuments({ userId }),
    ProductAnalysis.countDocuments({ userId }),
    Reminder.countDocuments({ userId, completed: false }),
    UserChallenge.countDocuments({ userId, status: "active" }),
    Analysis.find({ userId }).sort({ createdAt: -1 }).limit(5),
    ProductAnalysis.find({ userId }).sort({ createdAt: -1 }).limit(5),
    Reminder.find({ userId }).sort({ createdAt: -1 }).limit(5),
    UserChallenge.find({ userId }).populate("challengeId").sort({ updatedAt: -1 }).limit(5),
    Analysis.find({ userId, createdAt: { $gte: sevenDaysAgo } }).select("createdAt"),
    ProductAnalysis.find({ userId, createdAt: { $gte: sevenDaysAgo } }).select("createdAt"),
    ExercisePlan.find({ userId }).select("completedDates"),
    Reminder.find({ userId }).select("completionHistory"),
    UserChallenge.find({ userId }).select("completedDays"),
  ]);

  for (const a of weeklyAnalyses) {
    const key = new Date(a.createdAt).toISOString().slice(0, 10);
    if (dayMap.has(key)) dayMap.get(key).checks += 1;
  }
  for (const p of weeklyProducts) {
    const key = new Date(p.createdAt).toISOString().slice(0, 10);
    if (dayMap.has(key)) dayMap.get(key).checks += 1;
  }
  for (const plan of exercisePlans) {
    for (const dateKey of plan.completedDates || []) {
      if (dayMap.has(dateKey)) dayMap.get(dateKey).habits += 1;
    }
  }
  for (const rem of allUserReminders) {
    for (const dt of rem.completionHistory || []) {
      const key = new Date(dt).toISOString().slice(0, 10);
      if (dayMap.has(key)) dayMap.get(key).habits += 1;
    }
  }
  for (const uc of allUserChallenges) {
    for (const dt of uc.completedDays || []) {
      const key = new Date(dt).toISOString().slice(0, 10);
      if (dayMap.has(key)) dayMap.get(key).habits += 1;
    }
  }

  const recentActivity = [
    ...recentAnalyses.map((a) => ({
      id: a._id,
      type: `Fact Check (${a.inputType})`,
      title: a.inputSummary || "Submitted claim",
      status: a.classifications?.[0] || "Recorded",
      date: a.createdAt,
    })),
    ...recentProducts.map((p) => ({
      id: p._id,
      type: "Product Check",
      title: `${p.productName} (${p.brand})`,
      status: "Analyzed",
      date: p.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6);

  res.status(200).json({
    success: true,
    overviewMetrics: [
      { label: "Fact Checks", value: String(factCount), subtitle: "Saved claim analyses" },
      { label: "Products Reviewed", value: String(productCount), subtitle: "Label breakdowns" },
      {
        label: "Pending Reminders",
        value: String(activeRemindersCount),
        subtitle: "Active schedules",
      },
      {
        label: "Active Challenges",
        value: String(activeChallengesCount),
        subtitle: "Ongoing habits",
      },
    ],
    weeklyActivity: dayBuckets,
    recentActivity,
    reminders,
    challenges: userChallenges.map((uc) => ({
      id: uc.challengeId?._id || uc._id,
      title: uc.challengeId?.title || "Challenge",
      description: uc.challengeId?.description || "",
      progress: uc.progress,
      target: uc.challengeId?.duration || 7,
      status: uc.status,
    })),
  });
});

export const getHealthProfile = asyncHandler(async (req, res) => {
  let profile = await HealthProfile.findOne({ userId: req.user._id });
  if (!profile) {
    profile = await HealthProfile.create({ userId: req.user._id });
  }

  res.status(200).json({
    success: true,
    profile,
  });
});

export const upsertHealthProfile = asyncHandler(async (req, res) => {
  const allowedFields = [
    "ageRange",
    "allergies",
    "healthPreferences",
    "activityLevel",
    "dietaryPreferences",
    "healthConcerns",
  ];

  const update = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      update[field] = req.body[field];
    }
  }

  const profile = await HealthProfile.findOneAndUpdate(
    { userId: req.user._id },
    { $set: update, $setOnInsert: { userId: req.user._id } },
    { new: true, upsert: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    profile,
  });
});

export const getPublishedConditions = asyncHandler(async (req, res) => {
  const filter = { published: true };
  if (req.query.category && req.query.category !== "all") {
    filter.category = req.query.category;
  }
  if (req.query.reviewStatus && req.query.reviewStatus !== "all") {
    filter.reviewStatus = req.query.reviewStatus;
  }
  if (req.query.q) {
    const safeQ = escapeRegex(req.query.q);
    filter.$or = [
      { title: { $regex: safeQ, $options: "i" } },
      { description: { $regex: safeQ, $options: "i" } },
    ];
  }

  const items = await HealthCondition.find(filter).sort({ title: 1 });
  res.status(200).json({
    success: true,
    count: items.length,
    items,
  });
});

export const getPublishedConditionBySlugOrId = asyncHandler(async (req, res) => {
  const key = req.params.slug || req.params.id;
  const query = mongoose.Types.ObjectId.isValid(key)
    ? { _id: key, published: true }
    : { slug: String(key).toLowerCase(), published: true };

  const item = await HealthCondition.findOne(query);
  if (!item) {
    throw new ApiError(404, "Health condition guide not found.");
  }

  res.status(200).json({
    success: true,
    item,
  });
});

export const getPublishedArticles = asyncHandler(async (req, res) => {
  const filter = { published: true };
  if (req.query.category && req.query.category !== "all") {
    filter.category = { $regex: escapeRegex(req.query.category), $options: "i" };
  }
  if (req.query.tag && req.query.tag !== "all") {
    filter.tags = req.query.tag.toLowerCase();
  }
  if (req.query.q) {
    const safeQ = escapeRegex(req.query.q);
    filter.$or = [
      { title: { $regex: safeQ, $options: "i" } },
      { summary: { $regex: safeQ, $options: "i" } },
      { content: { $regex: safeQ, $options: "i" } },
    ];
  }

  const items = await HealthArticle.find(filter).sort({ createdAt: -1 }).limit(100);
  res.status(200).json({
    success: true,
    count: items.length,
    items,
  });
});

export const getPublishedArticleById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const query = mongoose.Types.ObjectId.isValid(id)
    ? { _id: id, published: true }
    : { slug: String(id).toLowerCase(), published: true };

  const item = await HealthArticle.findOne(query);
  if (!item) {
    throw new ApiError(404, "Educational article not found.");
  }

  res.status(200).json({
    success: true,
    item,
  });
});

export const getExercisePlans = asyncHandler(async (req, res) => {
  const items = await ExercisePlan.find({ userId: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    count: items.length,
    items,
    suggestions: DAILY_ACTIVITY_SUGGESTIONS,
  });
});

export const createExercisePlan = asyncHandler(async (req, res) => {
  const item = await ExercisePlan.create({
    ...req.body,
    userId: req.user._id,
  });

  res.status(201).json({
    success: true,
    item,
  });
});

export const updateExercisePlan = asyncHandler(async (req, res) => {
  Object.assign(req.resource, req.body);
  await req.resource.save();

  res.status(200).json({
    success: true,
    item: req.resource,
  });
});

export const toggleExerciseCompletion = asyncHandler(async (req, res) => {
  const dateKey = req.body?.date || new Date().toISOString().slice(0, 10);
  const existing = req.resource.completedDates || [];
  const hasDate = existing.includes(dateKey);

  req.resource.completedDates = hasDate
    ? existing.filter((d) => d !== dateKey)
    : [...existing, dateKey];

  await req.resource.save();

  res.status(200).json({
    success: true,
    item: req.resource,
    completedToday: !hasDate,
  });
});

export const deleteExercisePlan = asyncHandler(async (req, res) => {
  await req.resource.deleteOne();
  res.status(200).json({
    success: true,
    message: "Exercise routine deleted.",
  });
});

export const getNutritionArticles = asyncHandler(async (req, res) => {
  const filter = { published: true, category: "Nutrition Guide" };
  if (req.query.tag && req.query.tag !== "all") {
    filter.tags = req.query.tag.toLowerCase();
  }

  const items = await HealthArticle.find(filter).sort({ createdAt: -1 }).limit(50);

  res.status(200).json({
    success: true,
    count: items.length,
    items,
  });
});

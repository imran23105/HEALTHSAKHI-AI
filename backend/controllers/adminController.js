import ActivityLog from "../models/ActivityLog.js";
import Challenge from "../models/Challenge.js";
import ContactMessage from "../models/ContactMessage.js";
import HealthArticle from "../models/HealthArticle.js";
import HealthCondition from "../models/HealthCondition.js";
import User from "../models/User.js";
import { isAiConfigured } from "../services/aiService.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { recordActivityLog } from "../utils/logger.js";
import { escapeRegex } from "../utils/sanitize.js";

const toSlug = (text) =>
  String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const parsePagination = (query) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

export const getAdminStats = asyncHandler(async (req, res) => {
  const [
    registeredUsers,
    activeUsers,
    totalConditions,
    publishedConditions,
    totalArticles,
    publishedArticles,
    totalChallenges,
    publishedChallenges,
    aiErrorsCount,
    recentAiErrors,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isActive: true }),
    HealthCondition.countDocuments(),
    HealthCondition.countDocuments({ published: true }),
    HealthArticle.countDocuments(),
    HealthArticle.countDocuments({ published: true }),
    Challenge.countDocuments(),
    Challenge.countDocuments({ published: true }),
    ActivityLog.countDocuments({ category: "ai", level: "error" }),
    ActivityLog.find({ category: "ai", level: "error" }).sort({ createdAt: -1 }).limit(5),
  ]);

  res.status(200).json({
    success: true,
    stats: [
      {
        label: "Registered Users",
        value: String(registeredUsers),
        note: `${activeUsers} active accounts`,
      },
      {
        label: "Active Users",
        value: String(activeUsers),
        note: `${registeredUsers - activeUsers} deactivated`,
      },
      {
        label: "Condition Guides",
        value: String(totalConditions),
        note: `${publishedConditions} published`,
      },
      {
        label: "Articles & Challenges",
        value: `${publishedArticles} / ${publishedChallenges}`,
        note: `${totalArticles} articles, ${totalChallenges} challenges`,
      },
    ],
    aiMonitoring: {
      aiConfigured: isAiConfigured(),
      provider: process.env.AI_PROVIDER || "openai",
      aiErrorsCount,
      recentAiErrors,
    },
  });
});

export const getAdminLogs = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = {};
  if (req.query.category && req.query.category !== "all") {
    filter.category = req.query.category;
  }
  if (req.query.level && req.query.level !== "all") {
    filter.level = req.query.level;
  }
  if (req.query.q?.trim()) {
    const q = escapeRegex(req.query.q.trim());
    filter.$or = [
      { action: { $regex: q, $options: "i" } },
      { message: { $regex: q, $options: "i" } },
    ];
  }

  const [items, total] = await Promise.all([
    ActivityLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    ActivityLog.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

// Users management (basic account metadata only — never exposing private health records)
export const getAdminUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = {};

  if (req.query.role && ["user", "admin"].includes(req.query.role)) {
    filter.role = req.query.role;
  }
  if (req.query.status === "active") filter.isActive = true;
  if (req.query.status === "suspended" || req.query.status === "inactive") {
    filter.isActive = false;
  }
  if (req.query.q?.trim()) {
    const q = escapeRegex(req.query.q.trim());
    filter.$or = [
      { name: { $regex: q, $options: "i" } },
      { email: { $regex: q, $options: "i" } },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select("name email role isActive createdAt updatedAt")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  const items = users.map((u) => ({
    id: u._id,
    name: u.name,
    email: u.email,
    role: u.role,
    isActive: u.isActive,
    status: u.isActive ? "active" : "inactive",
    joined: u.createdAt,
  }));

  res.status(200).json({
    success: true,
    count: items.length,
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

export const updateAdminUser = asyncHandler(async (req, res) => {
  const { role, isActive, status } = req.body;
  const user = await User.findById(req.params.id).select(
    "name email role isActive createdAt updatedAt"
  );
  if (!user) throw new ApiError(404, "User not found.");

  const isSelf = user._id.toString() === req.user._id.toString();
  const nextActive =
    typeof isActive === "boolean"
      ? isActive
      : status === "active"
      ? true
      : status === "suspended" || status === "inactive"
      ? false
      : user.isActive;

  if (isSelf && !nextActive) {
    throw new ApiError(400, "Administrators cannot deactivate their own active account.");
  }
  if (isSelf && role && role !== "admin") {
    throw new ApiError(400, "Administrators cannot remove their own admin role.");
  }

  if (role && ["user", "admin"].includes(role)) user.role = role;
  user.isActive = nextActive;

  await user.save();

  await recordActivityLog({
    level: "info",
    category: "admin",
    action: "update_user_access",
    message: `Updated user ${user.email} (role=${user.role}, isActive=${user.isActive})`,
    statusCode: 200,
    actorId: req.user._id,
  });

  res.status(200).json({
    success: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      status: user.isActive ? "active" : "inactive",
      joined: user.createdAt,
    },
  });
});

// Health Conditions CRUD
export const getAdminConditions = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = {};
  if (req.query.category && req.query.category !== "all") {
    filter.category = req.query.category;
  }
  if (req.query.reviewStatus && req.query.reviewStatus !== "all") {
    filter.reviewStatus = req.query.reviewStatus;
  }
  if (req.query.published === "true") filter.published = true;
  if (req.query.published === "false") filter.published = false;
  if (req.query.q?.trim()) {
    const q = escapeRegex(req.query.q.trim());
    filter.$or = [
      { title: { $regex: q, $options: "i" } },
      { description: { $regex: q, $options: "i" } },
    ];
  }

  const [items, total] = await Promise.all([
    HealthCondition.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit),
    HealthCondition.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    count: items.length,
    items: items.map((c) => ({
      ...c.toJSON(),
      summary: c.description,
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

export const createAdminCondition = asyncHandler(async (req, res) => {
  const {
    title,
    slug,
    category,
    description,
    summary,
    overview,
    symptoms,
    riskFactors,
    diagnosticInfo,
    lifestyleGuidance,
    nutrition,
    exercise,
    sleepAndStress,
    treatmentOverview,
    whenToSeekAttention,
    references,
    published,
    reviewStatus,
    reviewNote,
  } = req.body;

  const isPublished = Boolean(published);
  const condition = await HealthCondition.create({
    title,
    slug: slug || `${toSlug(title)}-${Date.now().toString(36)}`,
    category: category || "General Wellness",
    description: description || summary,
    overview: overview || description || summary,
    symptoms: symptoms || [],
    riskFactors: riskFactors || [],
    diagnosticInfo: diagnosticInfo || [],
    lifestyleGuidance: lifestyleGuidance || [],
    nutrition: nutrition || [],
    exercise: exercise || [],
    sleepAndStress: sleepAndStress || [],
    treatmentOverview: treatmentOverview || [],
    whenToSeekAttention: whenToSeekAttention || [],
    references: references || [],
    published: isPublished,
    publishedAt: isPublished ? new Date() : undefined,
    reviewStatus: reviewStatus || "draft",
    reviewNote:
      reviewNote ||
      (reviewStatus === "approved" ? "Medically reviewed" : "Unreviewed draft"),
  });

  await recordActivityLog({
    level: "info",
    category: "admin",
    action: "create_condition",
    message: `Created condition '${condition.title}'`,
    statusCode: 201,
    actorId: req.user._id,
  });

  res.status(201).json({ success: true, item: condition });
});

export const updateAdminCondition = asyncHandler(async (req, res) => {
  const condition = await HealthCondition.findById(req.params.id);
  if (!condition) throw new ApiError(404, "Health condition not found.");

  const payload = { ...req.body };
  if (payload.summary && !payload.description) {
    payload.description = payload.summary;
  }
  if (payload.published && !condition.publishedAt) {
    payload.publishedAt = new Date();
  }
  Object.assign(condition, payload);
  await condition.save();

  await recordActivityLog({
    level: "info",
    category: "admin",
    action: "update_condition",
    message: `Updated condition '${condition.title}'`,
    statusCode: 200,
    actorId: req.user._id,
  });

  res.status(200).json({ success: true, item: condition });
});

export const toggleConditionPublish = asyncHandler(async (req, res) => {
  const condition = await HealthCondition.findById(req.params.id);
  if (!condition) throw new ApiError(404, "Health condition not found.");

  const nextPublished =
    typeof req.body?.published === "boolean" ? req.body.published : !condition.published;
  condition.published = nextPublished;
  if (nextPublished && !condition.publishedAt) {
    condition.publishedAt = new Date();
  }
  await condition.save();

  await recordActivityLog({
    level: "info",
    category: "admin",
    action: "publish_condition",
    message: `${nextPublished ? "Published" : "Unpublished"} condition '${condition.title}'`,
    statusCode: 200,
    actorId: req.user._id,
  });

  res.status(200).json({ success: true, item: condition });
});

export const deleteAdminCondition = asyncHandler(async (req, res) => {
  const deleted = await HealthCondition.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, "Health condition not found.");

  await recordActivityLog({
    level: "warn",
    category: "admin",
    action: "delete_condition",
    message: `Deleted condition '${deleted.title}'`,
    statusCode: 200,
    actorId: req.user._id,
  });

  res.status(200).json({ success: true, message: "Health condition deleted." });
});

// Health Articles CRUD
export const getAdminArticles = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = {};
  if (req.query.category && req.query.category !== "all") {
    filter.category = req.query.category;
  }
  if (req.query.status === "published" || req.query.published === "true") {
    filter.published = true;
  }
  if (req.query.status === "draft" || req.query.published === "false") {
    filter.published = false;
  }
  if (req.query.q?.trim()) {
    const q = escapeRegex(req.query.q.trim());
    filter.$or = [
      { title: { $regex: q, $options: "i" } },
      { category: { $regex: q, $options: "i" } },
    ];
  }

  const [items, total] = await Promise.all([
    HealthArticle.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit),
    HealthArticle.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    count: items.length,
    items: items.map((a) => ({
      ...a.toJSON(),
      status: a.published ? "published" : "draft",
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

export const createAdminArticle = asyncHandler(async (req, res) => {
  const {
    title,
    slug,
    category,
    tags,
    summary,
    content,
    mealHighlights,
    allergyConsiderations,
    readTime,
    references,
    published,
    publishedAt,
    status,
    reviewStatus,
    reviewNote,
  } = req.body;

  const isPublished = typeof published === "boolean" ? published : status === "published";

  const article = await HealthArticle.create({
    title,
    slug: slug || `${toSlug(title)}-${Date.now().toString(36)}`,
    category,
    tags: tags || [],
    summary,
    content: content || summary || title,
    mealHighlights: mealHighlights || [],
    allergyConsiderations: allergyConsiderations || [],
    readTime: readTime || "5 min",
    references: references || [],
    published: isPublished,
    publishedAt: publishedAt ? new Date(publishedAt) : isPublished ? new Date() : undefined,
    reviewStatus: reviewStatus || (isPublished ? "approved" : "draft"),
    reviewNote: reviewNote || undefined,
    authorId: req.user._id,
  });

  await recordActivityLog({
    level: "info",
    category: "admin",
    action: "create_article",
    message: `Created article '${article.title}'`,
    statusCode: 201,
    actorId: req.user._id,
  });

  res.status(201).json({ success: true, item: article });
});

export const updateAdminArticle = asyncHandler(async (req, res) => {
  const article = await HealthArticle.findById(req.params.id);
  if (!article) throw new ApiError(404, "Article not found.");

  const payload = { ...req.body };
  if (payload.status !== undefined && payload.published === undefined) {
    payload.published = payload.status === "published";
  }
  if (payload.published && !article.publishedAt && !payload.publishedAt) {
    payload.publishedAt = new Date();
  }
  Object.assign(article, payload);
  await article.save();

  await recordActivityLog({
    level: "info",
    category: "admin",
    action: "update_article",
    message: `Updated article '${article.title}'`,
    statusCode: 200,
    actorId: req.user._id,
  });

  res.status(200).json({ success: true, item: article });
});

export const toggleArticlePublish = asyncHandler(async (req, res) => {
  const article = await HealthArticle.findById(req.params.id);
  if (!article) throw new ApiError(404, "Article not found.");

  const nextPublished =
    typeof req.body?.published === "boolean" ? req.body.published : !article.published;
  article.published = nextPublished;
  if (nextPublished && !article.publishedAt) {
    article.publishedAt = new Date();
  }
  await article.save();

  await recordActivityLog({
    level: "info",
    category: "admin",
    action: "publish_article",
    message: `${nextPublished ? "Published" : "Unpublished"} article '${article.title}'`,
    statusCode: 200,
    actorId: req.user._id,
  });

  res.status(200).json({ success: true, item: article });
});

export const deleteAdminArticle = asyncHandler(async (req, res) => {
  const deleted = await HealthArticle.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, "Article not found.");

  await recordActivityLog({
    level: "warn",
    category: "admin",
    action: "delete_article",
    message: `Deleted article '${deleted.title}'`,
    statusCode: 200,
    actorId: req.user._id,
  });

  res.status(200).json({ success: true, message: "Article deleted." });
});

// Challenges CRUD
export const getAdminChallenges = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = {};
  if (req.query.difficulty && req.query.difficulty !== "all") {
    filter.difficulty = req.query.difficulty.toLowerCase();
  }
  if (req.query.published === "true") filter.published = true;
  if (req.query.published === "false") filter.published = false;
  if (req.query.q?.trim()) {
    const q = escapeRegex(req.query.q.trim());
    filter.$or = [
      { title: { $regex: q, $options: "i" } },
      { category: { $regex: q, $options: "i" } },
    ];
  }

  const [items, total] = await Promise.all([
    Challenge.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit),
    Challenge.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    count: items.length,
    items: items.map((c) => ({
      ...c.toJSON(),
      target: c.duration,
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

export const createAdminChallenge = asyncHandler(async (req, res) => {
  const { title, description, duration, target, difficulty, category, published } = req.body;

  const challenge = await Challenge.create({
    title,
    description,
    duration: Number(duration || target) || 7,
    difficulty: String(difficulty || "beginner").toLowerCase(),
    category,
    published: published !== undefined ? Boolean(published) : true,
  });

  await recordActivityLog({
    level: "info",
    category: "admin",
    action: "create_challenge",
    message: `Created challenge '${challenge.title}'`,
    statusCode: 201,
    actorId: req.user._id,
  });

  res.status(201).json({ success: true, item: challenge });
});

export const updateAdminChallenge = asyncHandler(async (req, res) => {
  const challenge = await Challenge.findById(req.params.id);
  if (!challenge) throw new ApiError(404, "Challenge not found.");

  const payload = { ...req.body };
  if (payload.target && !payload.duration) payload.duration = Number(payload.target);
  if (payload.difficulty) payload.difficulty = String(payload.difficulty).toLowerCase();
  Object.assign(challenge, payload);
  await challenge.save();

  await recordActivityLog({
    level: "info",
    category: "admin",
    action: "update_challenge",
    message: `Updated challenge '${challenge.title}'`,
    statusCode: 200,
    actorId: req.user._id,
  });

  res.status(200).json({ success: true, item: challenge });
});

export const toggleChallengePublish = asyncHandler(async (req, res) => {
  const challenge = await Challenge.findById(req.params.id);
  if (!challenge) throw new ApiError(404, "Challenge not found.");

  const nextPublished =
    typeof req.body?.published === "boolean" ? req.body.published : !challenge.published;
  challenge.published = nextPublished;
  await challenge.save();

  await recordActivityLog({
    level: "info",
    category: "admin",
    action: "publish_challenge",
    message: `${nextPublished ? "Published" : "Unpublished"} challenge '${challenge.title}'`,
    statusCode: 200,
    actorId: req.user._id,
  });

  res.status(200).json({ success: true, item: challenge });
});

export const deleteAdminChallenge = asyncHandler(async (req, res) => {
  const deleted = await Challenge.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, "Challenge not found.");

  await recordActivityLog({
    level: "warn",
    category: "admin",
    action: "delete_challenge",
    message: `Deleted challenge '${deleted.title}'`,
    statusCode: 200,
    actorId: req.user._id,
  });

  res.status(200).json({ success: true, message: "Challenge deleted." });
});

// Contact Messages management
export const getAdminContacts = asyncHandler(async (req, res) => {
  const items = await ContactMessage.find().sort({ createdAt: -1 }).limit(200);
  res.status(200).json({ success: true, count: items.length, items });
});

export const updateAdminContactStatus = asyncHandler(async (req, res) => {
  const msg = await ContactMessage.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true }
  );
  if (!msg) throw new ApiError(404, "Contact message not found.");
  res.status(200).json({ success: true, item: msg });
});

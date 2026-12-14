import Challenge from "../models/Challenge.js";
import UserChallenge from "../models/UserChallenge.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const buildBadgeList = (userChallenges = []) => {
  const completedCount = userChallenges.filter((c) => c.status === "completed").length;
  const totalCheckIns = userChallenges.reduce((sum, c) => sum + (c.progress || 0), 0);
  const maxStreak = userChallenges.reduce(
    (max, c) => Math.max(max, c.longestStreak || c.currentStreak || 0),
    0
  );

  return [
    {
      id: "first-step",
      title: "First Habit Step",
      criteria: "Log your first daily challenge check-in",
      earned: totalCheckIns >= 1,
    },
    {
      id: "streak-3",
      title: "3-Day Streak",
      criteria: "Reach a 3-day consecutive streak on any challenge",
      earned: maxStreak >= 3,
    },
    {
      id: "streak-7",
      title: "7-Day Consistency",
      criteria: "Reach a 7-day streak on any challenge",
      earned: maxStreak >= 7,
    },
    {
      id: "challenge-finisher",
      title: "Challenge Finisher",
      criteria: "Complete 1 full daily challenge",
      earned: completedCount >= 1,
    },
    {
      id: "habit-builder",
      title: "Multi-Habit Builder",
      criteria: "Complete 3 full wellness challenges",
      earned: completedCount >= 3,
    },
  ];
};

const formatMergedChallenge = (challenge, progressDoc) => {
  const duration = challenge.duration || 7;
  const progress = progressDoc?.progress || 0;
  const progressPercentage = Math.min(100, Math.round((progress / duration) * 100));

  return {
    ...challenge.toJSON(),
    target: duration,
    progress,
    progressPercentage,
    currentStreak: progressDoc?.currentStreak || 0,
    longestStreak: progressDoc?.longestStreak || 0,
    completedDays: progressDoc?.completedDays || [],
    lastCheckInDate: progressDoc?.lastCheckInDate || null,
    status: progressDoc?.status || "not_joined",
    completedAt: progressDoc?.completedAt || null,
  };
};

export const getChallenges = asyncHandler(async (req, res) => {
  const filter = { published: true };
  if (req.query.category && req.query.category !== "all") {
    filter.category = req.query.category;
  }
  if (req.query.difficulty && req.query.difficulty !== "all") {
    filter.difficulty = req.query.difficulty;
  }

  const challenges = await Challenge.find(filter).sort({ createdAt: 1 });

  let userProgressMap = new Map();
  if (req.user) {
    const enrolled = await UserChallenge.find({ userId: req.user._id });
    userProgressMap = new Map(
      enrolled.map((item) => [item.challengeId.toString(), item])
    );
  }

  const items = challenges.map((ch) =>
    formatMergedChallenge(ch, userProgressMap.get(ch._id.toString()))
  );

  res.status(200).json({
    success: true,
    count: items.length,
    items,
  });
});

export const getChallengeById = asyncHandler(async (req, res) => {
  const challenge = await Challenge.findOne({ _id: req.params.id, published: true });
  if (!challenge) {
    throw new ApiError(404, "Challenge not found.");
  }

  let progressDoc = null;
  if (req.user) {
    progressDoc = await UserChallenge.findOne({
      userId: req.user._id,
      challengeId: challenge._id,
    });
  }

  res.status(200).json({
    success: true,
    item: formatMergedChallenge(challenge, progressDoc),
  });
});

export const startChallenge = asyncHandler(async (req, res) => {
  const challenge = await Challenge.findOne({ _id: req.params.id, published: true });
  if (!challenge) {
    throw new ApiError(404, "Challenge not found.");
  }

  const existing = await UserChallenge.findOne({
    userId: req.user._id,
    challengeId: challenge._id,
  });

  if (existing) {
    return res.status(200).json({
      success: true,
      userChallenge: existing,
      item: formatMergedChallenge(challenge, existing),
    });
  }

  const created = await UserChallenge.create({
    userId: req.user._id,
    challengeId: challenge._id,
    progress: 0,
    currentStreak: 0,
    longestStreak: 0,
    status: "active",
  });

  res.status(201).json({
    success: true,
    userChallenge: created,
    item: formatMergedChallenge(challenge, created),
  });
});

export const updateChallengeProgress = asyncHandler(async (req, res) => {
  const challenge = await Challenge.findOne({ _id: req.params.id, published: true });
  if (!challenge) {
    throw new ApiError(404, "Challenge not found.");
  }

  let userChallenge = await UserChallenge.findOne({
    userId: req.user._id,
    challengeId: challenge._id,
  });

  if (!userChallenge) {
    userChallenge = await UserChallenge.create({
      userId: req.user._id,
      challengeId: challenge._id,
      progress: 0,
      currentStreak: 0,
      longestStreak: 0,
      status: "active",
    });
  }

  const todayIso = req.body?.date || new Date().toISOString().slice(0, 10);

  if (userChallenge.status === "completed") {
    return res.status(200).json({
      success: true,
      alreadyCompleted: true,
      userChallenge,
      item: formatMergedChallenge(challenge, userChallenge),
    });
  }

  // Prevent duplicate streak increments on the same day unless explicitly forced in tests
  if (userChallenge.lastCheckInDate === todayIso && !req.body?.allowMultipleSameDay) {
    return res.status(200).json({
      success: true,
      alreadyCheckedInToday: true,
      userChallenge,
      item: formatMergedChallenge(challenge, userChallenge),
    });
  }

  const yesterday = new Date(todayIso);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const yesterdayIso = yesterday.toISOString().slice(0, 10);

  const nextStreak =
    userChallenge.lastCheckInDate === yesterdayIso
      ? (userChallenge.currentStreak || 0) + 1
      : 1;

  userChallenge.currentStreak = nextStreak;
  userChallenge.longestStreak = Math.max(userChallenge.longestStreak || 0, nextStreak);
  userChallenge.lastCheckInDate = todayIso;
  userChallenge.progress = Math.min(challenge.duration, (userChallenge.progress || 0) + 1);
  userChallenge.completedDays.push(new Date(todayIso));

  if (userChallenge.progress >= challenge.duration) {
    userChallenge.status = "completed";
    userChallenge.completedAt = new Date();
  }

  await userChallenge.save();

  res.status(200).json({
    success: true,
    userChallenge,
    item: formatMergedChallenge(challenge, userChallenge),
  });
});

export const getMyChallengeProgress = asyncHandler(async (req, res) => {
  const userChallenges = await UserChallenge.find({ userId: req.user._id })
    .populate("challengeId")
    .sort({ updatedAt: -1 });

  const active = [];
  const completedHistory = [];

  for (const uc of userChallenges) {
    if (!uc.challengeId) continue;
    const merged = formatMergedChallenge(uc.challengeId, uc);
    if (uc.status === "completed") {
      completedHistory.push(merged);
    } else {
      active.push(merged);
    }
  }

  const achievements = buildBadgeList(userChallenges);
  const overallLongestStreak = userChallenges.reduce(
    (max, c) => Math.max(max, c.longestStreak || 0),
    0
  );

  res.status(200).json({
    success: true,
    active,
    completedHistory,
    overallLongestStreak,
    achievements,
  });
});

export const getAchievements = asyncHandler(async (req, res) => {
  const userChallenges = await UserChallenge.find({ userId: req.user._id });
  const items = buildBadgeList(userChallenges);

  res.status(200).json({
    success: true,
    items,
  });
});

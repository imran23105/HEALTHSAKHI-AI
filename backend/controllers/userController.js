import bcrypt from "bcryptjs";
import Analysis from "../models/Analysis.js";
import ExercisePlan from "../models/ExercisePlan.js";
import HealthProfile from "../models/HealthProfile.js";
import ProductAnalysis from "../models/ProductAnalysis.js";
import Reminder from "../models/Reminder.js";
import User from "../models/User.js";
import UserChallenge from "../models/UserChallenge.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import logger from "../utils/logger.js";
import { getClearAuthCookieOptions } from "../utils/token.js";

export const getMyAccount = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user.toJSON(),
  });
});

export const getUserProfile = asyncHandler(async (req, res) => {
  let profile = await HealthProfile.findOne({ userId: req.user._id });
  if (!profile) {
    profile = await HealthProfile.create({ userId: req.user._id });
  }

  res.status(200).json({
    success: true,
    user: req.user.toJSON(),
    profile: profile.toJSON(),
  });
});

export const updateUserProfile = asyncHandler(async (req, res) => {
  const {
    name,
    ageRange,
    allergies,
    healthPreferences,
    activityLevel,
    dietaryPreferences,
    healthConcerns,
  } = req.body;

  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, "User account not found.");
  }

  if (typeof name === "string" && name.trim()) {
    user.name = name.trim();
    await user.save();
  }

  const profileUpdate = {};
  if (ageRange !== undefined) profileUpdate.ageRange = ageRange;
  if (allergies !== undefined) profileUpdate.allergies = allergies;
  if (healthPreferences !== undefined) profileUpdate.healthPreferences = healthPreferences;
  if (activityLevel !== undefined) profileUpdate.activityLevel = activityLevel;
  if (dietaryPreferences !== undefined) profileUpdate.dietaryPreferences = dietaryPreferences;
  if (healthConcerns !== undefined) profileUpdate.healthConcerns = healthConcerns;

  const profile = await HealthProfile.findOneAndUpdate(
    { userId: req.user._id },
    { $set: profileUpdate, $setOnInsert: { userId: req.user._id } },
    { new: true, upsert: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    user: user.toJSON(),
    profile: profile.toJSON(),
  });
});

export const updateUserSettings = asyncHandler(async (req, res) => {
  const { name, emailReminders, weeklyDigest, currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select("+passwordHash");
  if (!user) {
    throw new ApiError(404, "User account not found.");
  }

  if (typeof name === "string" && name.trim()) {
    user.name = name.trim();
  }

  if (typeof emailReminders === "boolean") {
    user.notificationPreferences.emailReminders = emailReminders;
  }

  if (typeof weeklyDigest === "boolean") {
    user.notificationPreferences.weeklyDigest = weeklyDigest;
  }

  if (newPassword) {
    if (!currentPassword) {
      throw new ApiError(400, "Current password is required to set a new password.");
    }
    const matches = await user.comparePassword(currentPassword);
    if (!matches) {
      throw new ApiError(401, "Current password is incorrect.");
    }
    const salt = await bcrypt.genSalt(12);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
  }

  await user.save();

  res.status(200).json({
    success: true,
    user: user.toJSON(),
  });
});

export const deleteUserAccount = asyncHandler(async (req, res) => {
  const { password } = req.body || {};
  const user = await User.findById(req.user._id).select("+passwordHash");
  if (!user) {
    throw new ApiError(404, "User account not found.");
  }

  if (!password) {
    throw new ApiError(400, "Please confirm your password to delete your account.");
  }

  const matches = await user.comparePassword(password);
  if (!matches) {
    throw new ApiError(401, "Incorrect password. Account deletion cancelled.");
  }

  const userId = user._id;
  await Promise.all([
    HealthProfile.deleteMany({ userId }),
    Reminder.deleteMany({ userId }),
    Analysis.deleteMany({ userId }),
    ProductAnalysis.deleteMany({ userId }),
    UserChallenge.deleteMany({ userId }),
    ExercisePlan.deleteMany({ userId }),
    User.deleteOne({ _id: userId }),
  ]);

  res.clearCookie("token", getClearAuthCookieOptions());

  logger.info("User account deleted", { userId: userId.toString() });

  res.status(200).json({
    success: true,
    message: "Your account and associated personal records have been deleted.",
  });
});

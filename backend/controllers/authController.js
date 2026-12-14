import bcrypt from "bcryptjs";
import crypto from "crypto";
import { issueCsrfToken } from "../middleware/csrfMiddleware.js";
import HealthProfile from "../models/HealthProfile.js";
import User from "../models/User.js";
import { sendTransactionalEmail } from "../services/emailService.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import logger, { recordActivityLog } from "../utils/logger.js";
import {
  getAuthCookieOptions,
  getClearAuthCookieOptions,
  signAuthToken,
} from "../utils/token.js";

export const getCsrfToken = asyncHandler(async (req, res) => {
  const csrfToken = issueCsrfToken(req, res);
  res.status(200).json({ success: true, csrfToken });
});

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, "An account with this email already exists.");
  }

  const salt = await bcrypt.genSalt(12);
  const passwordHash = await bcrypt.hash(password, salt);

  const user = await User.create({
    name,
    email,
    passwordHash,
    role: "user",
  });

  await HealthProfile.create({ userId: user._id });

  const token = signAuthToken(user);
  res.cookie("token", token, getAuthCookieOptions());
  const csrfToken = issueCsrfToken(req, res);

  logger.info("User registered", { userId: user._id.toString() });
  recordActivityLog({
    level: "info",
    category: "auth",
    action: "user_register",
    message: `New account registered (${user.email})`,
    statusCode: 201,
    actorId: user._id,
  });

  res.status(201).json({
    success: true,
    user: user.toJSON(),
    csrfToken,
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select("+passwordHash");
  if (!user) {
    throw new ApiError(401, "Invalid email or password.");
  }

  if (!user.isActive) {
    throw new ApiError(403, "This account has been deactivated.");
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, "Invalid email or password.");
  }

  const token = signAuthToken(user);
  res.cookie("token", token, getAuthCookieOptions());
  const csrfToken = issueCsrfToken(req, res);

  logger.info("User logged in", { userId: user._id.toString() });
  recordActivityLog({
    level: "info",
    category: "auth",
    action: "user_login",
    message: `User signed in (${user.email})`,
    statusCode: 200,
    actorId: user._id,
  });

  res.status(200).json({
    success: true,
    user: user.toJSON(),
    csrfToken,
  });
});

export const logout = asyncHandler(async (req, res) => {
  res.clearCookie("token", getClearAuthCookieOptions());

  res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  const csrfToken = issueCsrfToken(req, res);
  res.status(200).json({
    success: true,
    user: req.user.toJSON(),
    csrfToken,
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) {
    return res.status(200).json({
      success: true,
      message: "If an account exists for that email, reset instructions have been prepared.",
    });
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");

  user.resetTokenHash = tokenHash;
  user.resetTokenExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
  await user.save();

  const resetUrl = `${process.env.CLIENT_URL || "http://localhost:5173"}/reset-password?token=${rawToken}`;
  const emailResult = await sendTransactionalEmail({
    to: user.email,
    subject: "Arogya Guard Password Reset",
    text: `Reset your password using this link (valid for 1 hour): ${resetUrl}`,
  });

  if (!emailResult.configured) {
    throw new ApiError(
      503,
      "Email delivery (SMTP) is not configured on this server. Password reset emails cannot be sent yet."
    );
  }

  res.status(200).json({
    success: true,
    message: "Password reset instructions sent.",
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

  const user = await User.findOne({
    resetTokenHash: tokenHash,
    resetTokenExpiresAt: { $gt: new Date() },
  }).select("+passwordHash +resetTokenHash +resetTokenExpiresAt");

  if (!user) {
    throw new ApiError(400, "Reset token is invalid or has expired.");
  }

  const salt = await bcrypt.genSalt(12);
  user.passwordHash = await bcrypt.hash(password, salt);
  user.resetTokenHash = undefined;
  user.resetTokenExpiresAt = undefined;
  await user.save();

  res.status(200).json({
    success: true,
    message: "Password updated successfully.",
  });
});

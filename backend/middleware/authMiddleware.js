import mongoose from "mongoose";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { verifyAuthToken } from "../utils/token.js";

const extractToken = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies?.token) {
    return req.cookies.token;
  }
  return null;
};

/**
 * Authenticates requests using JWT from Authorization Bearer header or HTTP-only cookie.
 */
export const protect = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) {
    throw new ApiError(401, "Authentication required. Please log in.");
  }

  let decoded;
  try {
    decoded = verifyAuthToken(token);
  } catch {
    throw new ApiError(401, "Invalid or expired authentication token.");
  }

  const user = await User.findById(decoded.sub).select("-passwordHash");
  if (!user) {
    throw new ApiError(401, "Account associated with this token no longer exists.");
  }

  if (!user.isActive) {
    throw new ApiError(403, "This account has been deactivated.");
  }

  req.user = user;
  next();
});

/**
 * Populates req.user when a valid token is present without rejecting anonymous requests.
 */
export const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) return next();

  try {
    const decoded = verifyAuthToken(token);
    const user = await User.findById(decoded.sub).select("-passwordHash");
    if (user && user.isActive) {
      req.user = user;
    }
  } catch {
    // Ignore invalid optional token
  }
  next();
});

/**
 * Restricts route access to users with the admin role.
 */
export const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, "Authentication required."));
  }
  if (req.user.role !== "admin") {
    return next(new ApiError(403, "Administrator privileges are required."));
  }
  next();
};

/**
 * Verifies resource ownership against req.user._id (or allows admin).
 */
export const verifyOwnership = (Model, paramName = "id", ownerField = "userId") =>
  asyncHandler(async (req, res, next) => {
    const resourceId = req.params[paramName];
    if (!mongoose.Types.ObjectId.isValid(resourceId)) {
      throw new ApiError(400, `Invalid resource identifier: ${resourceId}`);
    }

    const doc = await Model.findById(resourceId);
    if (!doc) {
      throw new ApiError(404, "Requested resource was not found.");
    }

    const ownerId = doc[ownerField]?.toString();
    const requesterId = req.user?._id?.toString();

    if (ownerId !== requesterId && req.user?.role !== "admin") {
      throw new ApiError(403, "You do not have permission to access this resource.");
    }

    req.resource = doc;
    next();
  });

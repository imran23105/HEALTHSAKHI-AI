import mongoose from "mongoose";
import ActivityLog from "../models/ActivityLog.js";

const REDACTED_KEYS = new Set([
  "password",
  "passwordhash",
  "currentpassword",
  "newpassword",
  "token",
  "authorization",
  "cookie",
  "jwt_secret",
  "cookie_secret",
  "openai_api_key",
  "cloudinary_api_secret",
  "resettokenhash",
]);

/**
 * Recursively redacts sensitive credentials/tokens before logging metadata.
 */
export const sanitizeForLog = (value) => {
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) return value.map(sanitizeForLog);
  if (typeof value === "object") {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (REDACTED_KEYS.has(key.toLowerCase())) {
        clean[key] = "[REDACTED]";
      } else {
        clean[key] = sanitizeForLog(val);
      }
    }
    return clean;
  }
  return value;
};

/**
 * Persists sanitized application activity and AI integration errors into MongoDB.
 */
export const recordActivityLog = async ({
  level = "info",
  category = "api",
  action = "event",
  message,
  statusCode,
  actorId,
  metadata = {},
}) => {
  if (mongoose.connection.readyState !== 1) return;
  try {
    await ActivityLog.create({
      level,
      category,
      action,
      message: String(message || action).slice(0, 600),
      statusCode,
      actorId,
      metadata: sanitizeForLog(metadata),
    });
  } catch {
    // Never crash request flow if log persistence fails
  }
};

export const logger = {
  info: (message, meta = null) => {
    const prefix = `[${new Date().toISOString()}] INFO: ${message}`;
    if (meta) {
      console.log(prefix, JSON.stringify(sanitizeForLog(meta)));
    } else {
      console.log(prefix);
    }
  },
  warn: (message, meta = null) => {
    const prefix = `[${new Date().toISOString()}] WARN: ${message}`;
    if (meta) {
      console.warn(prefix, JSON.stringify(sanitizeForLog(meta)));
    } else {
      console.warn(prefix);
    }
  },
  error: (message, meta = null) => {
    const prefix = `[${new Date().toISOString()}] ERROR: ${message}`;
    if (meta) {
      console.error(prefix, JSON.stringify(sanitizeForLog(meta)));
    } else {
      console.error(prefix);
    }
  },
};

export default logger;

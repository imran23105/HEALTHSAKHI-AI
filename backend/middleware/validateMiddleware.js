import { validationResult } from "express-validator";
import mongoose from "mongoose";
import ApiError from "../utils/ApiError.js";

/**
 * Validates req.body (or req[source]) using a Zod schema.
 */
export const validateZod =
  (schema, source = "body") =>
  (req, res, next) => {
    const parsed = schema.safeParse(req[source]);
    if (!parsed.success) {
      const details = parsed.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));
      return next(
        new ApiError(400, details[0]?.message || "Request validation failed.", details)
      );
    }
    req[source] = parsed.data;
    next();
  };

/**
 * Middleware to surface express-validator errors uniformly via ApiError.
 */
export const handleExpressValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const details = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));
    return next(
      new ApiError(400, details[0]?.message || "Request validation failed.", details)
    );
  }
  next();
};

/**
 * Ensures a route parameter is a valid MongoDB ObjectId.
 */
export const validateObjectIdParam =
  (paramName = "id") =>
  (req, res, next) => {
    const value = req.params[paramName];
    if (!mongoose.Types.ObjectId.isValid(value)) {
      return next(new ApiError(400, `Invalid identifier format for '${paramName}'.`));
    }
    next();
  };

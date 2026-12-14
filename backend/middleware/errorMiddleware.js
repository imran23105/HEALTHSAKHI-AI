import multer from "multer";
import ApiError from "../utils/ApiError.js";
import logger, { recordActivityLog } from "../utils/logger.js";

export const notFoundHandler = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";
  let details = err.details || undefined;

  if (err instanceof multer.MulterError) {
    statusCode = 400;
    message =
      err.code === "LIMIT_FILE_SIZE"
        ? `File exceeds maximum size of ${process.env.MAX_FILE_SIZE_MB || 25} MB.`
        : err.message;
  } else if (err.name === "ValidationError") {
    statusCode = 400;
    const issues = Object.values(err.errors || {}).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    message = issues[0]?.message || "Database validation failed.";
    details = issues;
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path || "identifier"} value.`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const dupField = Object.keys(err.keyPattern || {})[0] || "field";
    message = `A record with that ${dupField} already exists.`;
  }

  logger.error("API Error", {
    method: req.method,
    path: req.originalUrl,
    statusCode,
    message,
  });

  const isAiError =
    req.originalUrl.includes("/fact-check") ||
    req.originalUrl.includes("/products") ||
    err.details?.code === "AI_NOT_CONFIGURED";

  if (statusCode >= 500 || isAiError) {
    recordActivityLog({
      level: "error",
      category: isAiError ? "ai" : "api",
      action: `${req.method} ${req.originalUrl}`,
      message,
      statusCode,
      actorId: req.user?._id,
      metadata: {
        code: err.details?.code || undefined,
      },
    });
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details && { details }),
    ...(process.env.NODE_ENV === "development" && statusCode >= 500 && { stack: err.stack }),
  });
};

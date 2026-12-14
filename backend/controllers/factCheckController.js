import Analysis from "../models/Analysis.js";
import { isAiConfigured } from "../services/aiService.js";
import {
  executeFactCheckPipeline,
  queueAsyncVideoAnalysis,
} from "../services/factCheckPipeline.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const getAsyncThresholdBytes = () =>
  (Number(process.env.VIDEO_ASYNC_THRESHOLD_MB) || 5) * 1024 * 1024;

/**
 * Unified Phase 6 endpoint: POST /api/fact-check/analyze
 */
export const analyzeHealthInput = asyncHandler(async (req, res) => {
  const inputType = req.body.inputType || (req.file
    ? req.file.mimetype.startsWith("video/")
      ? "video"
      : "image"
    : req.body.url
    ? "url"
    : "text");

  if (inputType === "text") {
    const claim = (req.body.claim || req.body.text || "").trim();
    if (claim.length < 10) {
      throw new ApiError(400, "Health claim text must be at least 10 characters.");
    }
    const record = await executeFactCheckPipeline({
      userId: req.user._id,
      inputType: "text",
      claim,
    });
    return res.status(201).json({ success: true, ...record.toJSON() });
  }

  if (inputType === "url") {
    const url = (req.body.url || "").trim();
    if (!url) throw new ApiError(400, "Please provide a public URL.");
    const record = await executeFactCheckPipeline({
      userId: req.user._id,
      inputType: "url",
      url,
    });
    return res.status(201).json({ success: true, ...record.toJSON() });
  }

  if (inputType === "image" || inputType === "screenshot") {
    if (!req.file) {
      throw new ApiError(400, "Please upload an image or screenshot file.");
    }
    const record = await executeFactCheckPipeline({
      userId: req.user._id,
      inputType,
      file: req.file,
    });
    return res.status(201).json({ success: true, ...record.toJSON() });
  }

  if (inputType === "video") {
    if (!req.file) {
      throw new ApiError(400, "Please upload a video file.");
    }

    if (!isAiConfigured()) {
      const err = new ApiError(
        503,
        "AI/STT credentials are missing or disabled. Configure ENABLE_AI_FEATURES=true and OPENAI_API_KEY in backend/.env."
      );
      err.details = {
        code: "AI_NOT_CONFIGURED",
        setupRequired: ["ENABLE_AI_FEATURES=true", "OPENAI_API_KEY"],
      };
      throw err;
    }

    const shouldRunAsync =
      req.body.async === "true" ||
      req.body.async === true ||
      req.file.size >= getAsyncThresholdBytes();

    if (shouldRunAsync) {
      const pending = await queueAsyncVideoAnalysis({
        userId: req.user._id,
        file: req.file,
      });
      return res.status(202).json({
        success: true,
        async: true,
        ...pending.toJSON(),
      });
    }

    const record = await executeFactCheckPipeline({
      userId: req.user._id,
      inputType: "video",
      file: req.file,
    });
    return res.status(201).json({ success: true, ...record.toJSON() });
  }

  throw new ApiError(400, `Unsupported inputType: ${inputType}`);
});

export const analyzeText = asyncHandler(async (req, res) => {
  req.body.inputType = "text";
  return analyzeHealthInput(req, res);
});

export const analyzeUrl = asyncHandler(async (req, res) => {
  req.body.inputType = "url";
  return analyzeHealthInput(req, res);
});

export const analyzeMedia = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "Please upload an image, screenshot, or video file.");
  }
  if (!req.body.inputType) {
    req.body.inputType =
      req.body.mediaType ||
      (req.file.mimetype.startsWith("video/") ? "video" : "image");
  }
  return analyzeHealthInput(req, res);
});

export const getAnalysisHistory = asyncHandler(async (req, res) => {
  const filter = { userId: req.user._id };
  if (
    req.query.inputType &&
    ["text", "url", "image", "screenshot", "video"].includes(req.query.inputType)
  ) {
    filter.inputType = req.query.inputType;
  }

  const items = await Analysis.find(filter).sort({ createdAt: -1 }).limit(100);

  res.status(200).json({
    success: true,
    count: items.length,
    items,
  });
});

export const getAnalysisById = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    item: req.resource,
  });
});

export const deleteAnalysisById = asyncHandler(async (req, res) => {
  await req.resource.deleteOne();
  res.status(200).json({
    success: true,
    message: "Analysis record deleted.",
  });
});

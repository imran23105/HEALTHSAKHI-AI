import fs from "fs/promises";
import Analysis from "../models/Analysis.js";
import ApiError from "../utils/ApiError.js";
import logger from "../utils/logger.js";
import {
  evaluateClaimsAgainstEvidence,
  extractHealthClaimsWithAI,
  isAiConfigured,
} from "./aiService.js";
import { retrieveMedicalEvidenceForClaims } from "./medicalEvidenceService.js";
import { extractAudioFromVideo } from "./mediaService.js";
import { extractTextFromImage } from "./ocrService.js";
import { persistUploadedFile } from "./storageService.js";
import { transcribeAudioToText } from "./sttService.js";
import { extractTextFromPublicUrl } from "./urlExtractorService.js";

const updateJobStage = async (analysisId, stage, status = "processing") => {
  if (!analysisId) return;
  await Analysis.findByIdAndUpdate(analysisId, {
    status,
    processingStage: stage,
  }).catch(() => {});
};

/**
 * Executes Steps 2–10 of the Fact-Checker workflow for an input payload.
 */
export const executeFactCheckPipeline = async ({
  userId,
  inputType,
  claim,
  url,
  file,
  existingRecordId = null,
}) => {
  let tempAudioPath = null;

  try {
    let extractedText = "";
    let inputSummary = "";
    let mediaUrl;

    // Steps 2–4: Extract raw text from the submitted medium
    if (inputType === "text") {
      extractedText = claim.trim();
      inputSummary = extractedText.slice(0, 500);
    } else if (inputType === "url") {
      await updateJobStage(existingRecordId, "fetching_url");
      extractedText = await extractTextFromPublicUrl(url);
      inputSummary = url.slice(0, 500);
    } else if (inputType === "image" || inputType === "screenshot") {
      if (!file) throw new ApiError(400, "Please upload an image or screenshot file.");
      await updateJobStage(existingRecordId, "running_ocr");
      const ocr = await extractTextFromImage(file.path);
      extractedText = ocr.text;
      mediaUrl = await persistUploadedFile(file, "arogya-guard/fact-checks");
      inputSummary = `${inputType.toUpperCase()} OCR (${file.originalname || "upload"})`;
    } else if (inputType === "video") {
      if (!file) throw new ApiError(400, "Please upload a video file.");
      await updateJobStage(existingRecordId, "extracting_audio");
      tempAudioPath = await extractAudioFromVideo(file.path);

      await updateJobStage(existingRecordId, "transcribing_audio");
      extractedText = await transcribeAudioToText(tempAudioPath);
      mediaUrl = await persistUploadedFile(file, "arogya-guard/fact-checks");
      inputSummary = `VIDEO (${file.originalname || "upload"})`;
    } else {
      throw new ApiError(400, `Unsupported inputType: ${inputType}`);
    }

    // Verify AI provider readiness before claim extraction
    if (!isAiConfigured()) {
      const err = new ApiError(
        503,
        "AI credentials are missing or disabled. Configure ENABLE_AI_FEATURES=true and OPENAI_API_KEY in backend/.env to run live verification."
      );
      err.details = {
        code: "AI_NOT_CONFIGURED",
        setupRequired: ["ENABLE_AI_FEATURES=true", "OPENAI_API_KEY"],
        extractedTextPreview: extractedText.slice(0, 300),
      };
      throw err;
    }

    // Step 5: Extract atomic health claims
    await updateJobStage(existingRecordId, "extracting_claims");
    const claims = await extractHealthClaimsWithAI(extractedText);

    // Step 6: Query trusted medical sources (WHO, ICMR, MoHFW, NICE, PubMed, Cochrane)
    await updateJobStage(existingRecordId, "retrieving_evidence");
    const retrieval = await retrieveMedicalEvidenceForClaims(claims);

    // Steps 7–9: Compare claims against retrieved evidence and validate response
    await updateJobStage(existingRecordId, "evaluating_evidence");
    const evaluation = await evaluateClaimsAgainstEvidence({
      claims,
      retrievedEvidence: retrieval.evidence,
      retrievalNotes: retrieval.retrievalNotes,
    });

    const classifications = [
      ...new Set(evaluation.claims.map((c) => c.classification)),
    ];

    const payload = {
      userId,
      inputType,
      inputSummary,
      extractedText: extractedText.slice(0, 12000),
      ...(mediaUrl && { mediaUrl }),
      status: "completed",
      processingStage: "completed",
      overallSummary: evaluation.overallSummary,
      extractedClaims: evaluation.claims,
      classifications,
      evidence: retrieval.evidence,
      sourcesQueried: retrieval.sourcesQueried,
      sourcesRetrieved: retrieval.sourcesRetrieved,
      limitations: evaluation.limitations,
    };

    // Step 10: Persist in MongoDB
    if (existingRecordId) {
      return await Analysis.findByIdAndUpdate(existingRecordId, payload, {
        new: true,
        runValidators: true,
      });
    }

    return await Analysis.create(payload);
  } catch (error) {
    if (existingRecordId) {
      await Analysis.findByIdAndUpdate(existingRecordId, {
        status: "failed",
        processingStage: "failed",
        errorMessage: error.message,
      }).catch(() => {});
    }
    throw error;
  } finally {
    if (tempAudioPath) {
      await fs.unlink(tempAudioPath).catch(() => {});
    }
  }
};

/**
 * Queues a large video analysis in the background and returns the pending Analysis document.
 */
export const queueAsyncVideoAnalysis = async ({ userId, file }) => {
  const pendingRecord = await Analysis.create({
    userId,
    inputType: "video",
    inputSummary: `VIDEO (${file.originalname || "upload"})`,
    status: "processing",
    processingStage: "queued",
  });

  setImmediate(async () => {
    try {
      await executeFactCheckPipeline({
        userId,
        inputType: "video",
        file,
        existingRecordId: pendingRecord._id,
      });
    } catch (err) {
      logger.error("Async video fact-check job failed", {
        analysisId: pendingRecord._id.toString(),
        message: err.message,
      });
    }
  });

  return pendingRecord;
};

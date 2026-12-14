import { createWorker } from "tesseract.js";
import ApiError from "../utils/ApiError.js";
import logger from "../utils/logger.js";

/**
 * Extracts text from an uploaded image or screenshot using Tesseract OCR.
 */
export const extractTextFromImage = async (filePath) => {
  let worker;
  try {
    worker = await createWorker("eng");
    const result = await worker.recognize(filePath);
    const text = (result?.data?.text || "").replace(/\s+/g, " ").trim();
    const confidence = result?.data?.confidence ?? null;

    if (!text || text.length < 5) {
      throw new ApiError(
        422,
        "OCR could not detect readable health text in the uploaded image. Try a clearer image or enter the text directly."
      );
    }

    return { text, confidence };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    logger.error("OCR extraction failed", { message: error.message });
    throw new ApiError(500, "Failed to extract text from the uploaded image.");
  } finally {
    if (worker) {
      await worker.terminate().catch(() => {});
    }
  }
};

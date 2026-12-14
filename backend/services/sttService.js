import fs from "fs";
import OpenAI from "openai";
import ApiError from "../utils/ApiError.js";

/**
 * Transcribes an audio file into text using the configured speech-to-text provider.
 */
export const transcribeAudioToText = async (audioPath) => {
  const provider = (process.env.STT_PROVIDER || "openai").toLowerCase();
  const aiEnabled = process.env.ENABLE_AI_FEATURES === "true";

  if (provider !== "openai") {
    throw new ApiError(501, `Speech-to-text provider '${provider}' is not supported.`);
  }

  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!aiEnabled || !apiKey) {
    throw new ApiError(
      503,
      "Speech-to-text transcription is disabled or missing OPENAI_API_KEY. Set ENABLE_AI_FEATURES=true and OPENAI_API_KEY in backend/.env."
    );
  }

  const client = new OpenAI({ apiKey });
  const model = process.env.STT_MODEL?.trim() || "whisper-1";

  const transcription = await client.audio.transcriptions.create({
    file: fs.createReadStream(audioPath),
    model,
  });

  const text = (transcription?.text || "").trim();
  if (!text || text.length < 5) {
    throw new ApiError(422, "Speech-to-text did not detect spoken health content in the audio.");
  }

  return text;
};

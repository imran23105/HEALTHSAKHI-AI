import { execFile } from "child_process";
import crypto from "crypto";
import fs from "fs/promises";
import os from "os";
import path from "path";
import { promisify } from "util";
import ApiError from "../utils/ApiError.js";
import logger from "../utils/logger.js";

const execFileAsync = promisify(execFile);

/**
 * Extracts mono MP3 audio from an uploaded video file using ffmpeg.
 * Caller is responsible for removing the returned temporary audio file.
 */
export const extractAudioFromVideo = async (videoPath) => {
  const tempAudioPath = path.join(
    os.tmpdir(),
    `arogya-guard-audio-${Date.now()}-${crypto.randomBytes(6).toString("hex")}.mp3`
  );

  try {
    await execFileAsync(
      "ffmpeg",
      [
        "-y",
        "-i",
        videoPath,
        "-vn",
        "-acodec",
        "libmp3lame",
        "-ar",
        "16000",
        "-ac",
        "1",
        "-b:a",
        "64k",
        tempAudioPath,
      ],
      { timeout: 120000 }
    );

    const stat = await fs.stat(tempAudioPath);
    if (!stat || stat.size < 256) {
      throw new ApiError(
        422,
        "No usable audio track was found in the uploaded video."
      );
    }

    return tempAudioPath;
  } catch (error) {
    await fs.unlink(tempAudioPath).catch(() => {});
    if (error instanceof ApiError) throw error;
    logger.error("ffmpeg audio extraction failed", { message: error.message });
    throw new ApiError(
      422,
      "Unable to extract audio from the uploaded video. Verify the file contains an audio stream and ffmpeg is installed."
    );
  }
};

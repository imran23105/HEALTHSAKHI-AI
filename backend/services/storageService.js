import { v2 as cloudinary } from "cloudinary";
import fs from "fs/promises";
import logger from "../utils/logger.js";

const isCloudinaryConfigured = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

/**
 * Stores an uploaded file via Cloudinary when configured, or retains local upload URL.
 */
export const persistUploadedFile = async (file, folder = "arogya-guard") => {
  if (!file) return null;

  if (isCloudinaryConfigured()) {
    try {
      const uploaded = await cloudinary.uploader.upload(file.path, {
        folder,
        resource_type: "auto",
      });
      await fs.unlink(file.path).catch(() => {});
      return uploaded.secure_url;
    } catch (error) {
      logger.warn("Cloudinary upload failed; falling back to local upload path", {
        reason: error.message,
      });
    }
  }

  return `/uploads/${file.filename}`;
};

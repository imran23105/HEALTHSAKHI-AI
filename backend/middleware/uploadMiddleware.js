import crypto from "crypto";
import fs from "fs";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import ApiError from "../utils/ApiError.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadFolderName = process.env.UPLOAD_DIR || "uploads";
const uploadRoot = path.resolve(__dirname, "..", uploadFolderName);
fs.mkdirSync(uploadRoot, { recursive: true });

const maxBytes = (Number(process.env.MAX_FILE_SIZE_MB) || 25) * 1024 * 1024;

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadRoot);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const safeName = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${ext}`;
    cb(null, safeName);
  },
});

const IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MEDIA_MIMES = new Set([
  ...IMAGE_MIMES,
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

const createFilter = (allowedSet) => (req, file, cb) => {
  if (!allowedSet.has(file.mimetype)) {
    return cb(
      new ApiError(400, `Unsupported file type: ${file.mimetype}`),
      false
    );
  }
  cb(null, true);
};

export const uploadImage = multer({
  storage,
  limits: { fileSize: maxBytes },
  fileFilter: createFilter(IMAGE_MIMES),
});

export const uploadMedia = multer({
  storage,
  limits: { fileSize: maxBytes },
  fileFilter: createFilter(MEDIA_MIMES),
});

import logger from "../utils/logger.js";

/**
 * Validates required and optional backend environment variables on startup.
 * Fails fast in production when critical secrets or connection URIs are missing.
 */
export const validateEnvironment = ({ env = process.env, exitOnError = false } = {}) => {
  const isProd = env.NODE_ENV === "production";
  const errors = [];
  const warnings = [];

  if (!env.MONGO_URI?.trim()) {
    if (isProd) errors.push("MONGO_URI is required in production.");
    else warnings.push("MONGO_URI is not set; defaulting to mongodb://127.0.0.1:27017/healthsakhi_ai.");
  }

  if (!env.JWT_SECRET?.trim()) {
    errors.push("JWT_SECRET is required.");
  } else if (isProd && env.JWT_SECRET.trim().length < 24) {
    errors.push("JWT_SECRET must be at least 24 characters in production.");
  }

  if (isProd && !env.CLIENT_URL?.trim()) {
    errors.push("CLIENT_URL must be set to your production frontend origin (e.g. Vercel URL).");
  }

  if (env.ENABLE_AI_FEATURES === "true" && !env.OPENAI_API_KEY?.trim()) {
    const msg = "ENABLE_AI_FEATURES=true requires OPENAI_API_KEY to be set.";
    if (isProd) errors.push(msg);
    else warnings.push(msg);
  }

  const maxMb = Number(env.MAX_FILE_SIZE_MB || 25);
  if (Number.isNaN(maxMb) || maxMb <= 0 || maxMb > 100) {
    warnings.push("MAX_FILE_SIZE_MB should be between 1 and 100; falling back cleanly where invalid.");
  }

  if (!env.SMTP_HOST?.trim() || !env.SMTP_USER?.trim() || !env.SMTP_PASS?.trim()) {
    warnings.push("SMTP credentials are unconfigured; password-reset email dispatch will return 503.");
  }

  if (!env.CLOUDINARY_CLOUD_NAME?.trim() || !env.CLOUDINARY_API_KEY?.trim() || !env.CLOUDINARY_API_SECRET?.trim()) {
    warnings.push("Cloudinary credentials are unconfigured; uploaded files use ephemeral local disk storage.");
  }

  const features = {
    aiConfigured: env.ENABLE_AI_FEATURES === "true" && Boolean(env.OPENAI_API_KEY?.trim()),
    smtpConfigured: Boolean(env.SMTP_HOST?.trim() && env.SMTP_USER?.trim() && env.SMTP_PASS?.trim()),
    cloudinaryConfigured: Boolean(
      env.CLOUDINARY_CLOUD_NAME?.trim() &&
        env.CLOUDINARY_API_KEY?.trim() &&
        env.CLOUDINARY_API_SECRET?.trim()
    ),
  };

  for (const w of warnings) {
    logger.warn(`Env notice: ${w}`);
  }

  if (errors.length > 0) {
    for (const err of errors) {
      logger.error(`Env error: ${err}`);
    }
    if (exitOnError) {
      process.exit(1);
    }
  }

  return { valid: errors.length === 0, errors, warnings, features };
};

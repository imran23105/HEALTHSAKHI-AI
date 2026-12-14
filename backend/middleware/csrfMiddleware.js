import crypto from "crypto";
import { isOriginAllowed } from "../config/cors.js";
import ApiError from "../utils/ApiError.js";

const CSRF_COOKIE_NAME = "XSRF-TOKEN";
const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export const issueCsrfToken = (req, res) => {
  let token = req.cookies?.[CSRF_COOKIE_NAME];
  if (!token) {
    token = crypto.randomBytes(32).toString("hex");
  }

  const isProd = process.env.NODE_ENV === "production";
  const sameSite = process.env.COOKIE_SAME_SITE || (isProd ? "none" : "lax");
  const secure = isProd || sameSite === "none";

  res.cookie(CSRF_COOKIE_NAME, token, {
    httpOnly: false,
    sameSite,
    secure,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return token;
};

/**
 * Validates Origin/Referer and double-submit CSRF token for cookie-authenticated mutations.
 */
export const csrfProtect = (req, res, next) => {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  // Bearer-token requests without cookie reliance are not vulnerable to CSRF
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return next();
  }

  const origin = req.headers.origin;
  if (origin && !isOriginAllowed(origin)) {
    return next(new ApiError(403, "Cross-origin request blocked by CSRF policy."));
  }

  // Enforce double-submit CSRF token when an authenticated session cookie is present
  if (req.cookies?.token) {
    const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
    const headerToken = req.headers["x-xsrf-token"] || req.headers["x-csrf-token"];

    if (!cookieToken || !headerToken || cookieToken !== headerToken) {
      return next(new ApiError(403, "Invalid or missing CSRF token."));
    }
  }

  next();
};

import jwt from "jsonwebtoken";
import ApiError from "./ApiError.js";

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new ApiError(500, "JWT_SECRET is not configured on the server.");
  }
  return secret;
};

export const signAuthToken = (user) => {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
};

export const verifyAuthToken = (token) => {
  return jwt.verify(token, getJwtSecret());
};

export const getAuthCookieOptions = () => {
  const isProd = process.env.NODE_ENV === "production";
  const sameSite = process.env.COOKIE_SAME_SITE || (isProd ? "none" : "lax");
  const secure = isProd || sameSite === "none";

  return {
    httpOnly: true,
    sameSite,
    secure,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    ...(process.env.COOKIE_DOMAIN ? { domain: process.env.COOKIE_DOMAIN } : {}),
  };
};

export const getClearAuthCookieOptions = () => {
  const opts = getAuthCookieOptions();
  delete opts.maxAge;
  return opts;
};

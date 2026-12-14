const parseOriginList = (raw = "") =>
  String(raw)
    .split(",")
    .map((item) => item.trim().replace(/\/+$/, ""))
    .filter(Boolean);

/**
 * Builds the list of allowed frontend origins from CLIENT_URL and CORS_ORIGINS.
 */
export const getAllowedOrigins = () => {
  const combined = [
    ...parseOriginList(process.env.CLIENT_URL || "http://localhost:5173"),
    ...parseOriginList(process.env.CORS_ORIGINS || ""),
  ];
  return [...new Set(combined)];
};

/**
 * Checks whether an incoming HTTP Origin header is permitted.
 */
export const isOriginAllowed = (origin) => {
  if (!origin) return true;
  const normalized = origin.trim().replace(/\/+$/, "");
  return getAllowedOrigins().includes(normalized);
};

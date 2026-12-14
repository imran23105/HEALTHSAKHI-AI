/**
 * Escapes RegExp special characters in untrusted user input before passing to MongoDB $regex.
 */
export const escapeRegex = (value = "") =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const DANGEROUS_KEYS = new Set(["__proto__", "constructor", "prototype"]);

/**
 * Recursively strips MongoDB operator keys (starting with `$`), keys containing `.` in user payloads,
 * prototype-pollution keys, and null bytes from request inputs.
 */
export const sanitizeValue = (input) => {
  if (typeof input === "string") {
    return input.replace(/\0/g, "");
  }
  if (Array.isArray(input)) {
    return input.map((item) => sanitizeValue(item));
  }
  if (input && typeof input === "object" && input.constructor === Object) {
    const clean = {};
    for (const [key, val] of Object.entries(input)) {
      if (DANGEROUS_KEYS.has(key) || key.startsWith("$") || key.includes(".")) {
        continue;
      }
      clean[key] = sanitizeValue(val);
    }
    return clean;
  }
  return input;
};

/**
 * Express middleware that sanitizes req.body, req.query, and req.params in-place
 * to mitigate NoSQL operator injection and null-byte payloads.
 */
export const sanitizeNoSqlInput = (req, res, next) => {
  if (req.body && typeof req.body === "object") {
    req.body = sanitizeValue(req.body);
  }
  if (req.query && typeof req.query === "object") {
    const cleanedQuery = sanitizeValue(req.query);
    for (const key of Object.keys(req.query)) {
      delete req.query[key];
    }
    Object.assign(req.query, cleanedQuery);
  }
  if (req.params && typeof req.params === "object") {
    const cleanedParams = sanitizeValue(req.params);
    for (const key of Object.keys(req.params)) {
      req.params[key] = cleanedParams[key];
    }
  }
  next();
};

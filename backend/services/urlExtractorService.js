import * as cheerio from "cheerio";
import ApiError from "../utils/ApiError.js";

const BLOCKED_HOSTS = new Set(["localhost", "127.0.0.1", "0.0.0.0", "::1"]);

const isPrivateIp = (hostname) => {
  if (/^10\./.test(hostname)) return true;
  if (/^192\.168\./.test(hostname)) return true;
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(hostname)) return true;
  if (/^169\.254\./.test(hostname)) return true;
  if (hostname.endsWith(".local") || hostname.endsWith(".internal")) return true;
  return false;
};

/**
 * Validates a public HTTP/HTTPS URL and extracts clean article text for claim analysis.
 */
export const extractTextFromPublicUrl = async (rawUrl) => {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new ApiError(400, "Invalid URL format.");
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new ApiError(400, "Only http and https URLs are supported.");
  }

  const host = parsed.hostname.toLowerCase();
  if (BLOCKED_HOSTS.has(host) || isPrivateIp(host)) {
    throw new ApiError(400, "Private or local network URLs are not permitted.");
  }

  let response;
  try {
    response = await fetch(parsed.toString(), {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(10000),
      headers: {
        "User-Agent": "ArogyaGuard-FactCheckBot/1.0 (+educational-health-literacy)",
        Accept: "text/html, text/plain;q=0.9",
      },
    });
  } catch (error) {
    throw new ApiError(
      422,
      `Unable to retrieve the submitted URL (${error.message}).`
    );
  }

  if (!response.ok) {
    throw new ApiError(
      422,
      `The submitted URL returned HTTP ${response.status} and could not be read.`
    );
  }

  const contentType = response.headers.get("content-type") || "";
  const rawText = await response.text();
  if (!rawText) {
    throw new ApiError(422, "The submitted URL returned empty content.");
  }

  if (contentType.includes("text/plain")) {
    return rawText.replace(/\s+/g, " ").trim().slice(0, 10000);
  }

  const $ = cheerio.load(rawText);
  $("script, style, noscript, nav, footer, header, aside").remove();

  const title = $("title").text().trim();
  const metaDesc = $('meta[name="description"]').attr("content")?.trim() || "";
  const mainContainer = $("article, main").first();
  const bodyText = (mainContainer.length ? mainContainer : $("body"))
    .find("h1, h2, h3, p, li")
    .map((_, el) => $(el).text().trim())
    .get()
    .filter((line) => line.length > 15)
    .join(" ");

  const combined = [title, metaDesc, bodyText].filter(Boolean).join(". ").replace(/\s+/g, " ").trim();

  if (combined.length < 30) {
    throw new ApiError(
      422,
      "Could not extract enough readable text from this URL (it may require JavaScript rendering or authentication)."
    );
  }

  return combined.slice(0, 10000);
};

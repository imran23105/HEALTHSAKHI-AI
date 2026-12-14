import OpenAI from "openai";
import { z } from "zod";
import { FACT_CHECK_CLASSIFICATIONS } from "../models/Analysis.js";
import ApiError from "../utils/ApiError.js";

const evidenceItemZod = z.object({
  source: z.string().trim().min(1),
  title: z.string().trim().optional().default(""),
  summary: z.string().trim().optional().default(""),
  url: z.string().trim().optional().default(""),
  publicationDate: z.string().trim().optional().default("Date unavailable"),
});

const claimAnalysisZod = z.object({
  originalClaim: z.string().trim().min(3),
  classification: z.enum(FACT_CHECK_CLASSIFICATIONS),
  explanation: z.string().trim().min(5),
  supportingEvidence: z.array(evidenceItemZod).default([]),
  contradictoryEvidence: z.array(evidenceItemZod).default([]),
  evidenceQuality: z.enum(["High", "Moderate", "Low", "Insufficient"]),
  sourceUrls: z.array(z.string().trim()).default([]),
  publicationDates: z.array(z.string().trim()).default([]),
  limitations: z.array(z.string().trim()).default([]),
  safetyWarnings: z.array(z.string().trim()).default([]),
});

export const structuredFactCheckZod = z.object({
  overallSummary: z.string().trim().min(5),
  claims: z.array(claimAnalysisZod).min(1),
  limitations: z.array(z.string().trim()).default([]),
});

export const isAiConfigured = () => {
  const aiEnabled = process.env.ENABLE_AI_FEATURES === "true";
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  return Boolean(aiEnabled && apiKey);
};

const getLLMClient = () => {
  const provider = (process.env.AI_PROVIDER || "openai").toLowerCase();
  if (!["openai", "openai-compatible"].includes(provider)) {
    throw new ApiError(501, `Configured AI_PROVIDER '${provider}' is not supported.`);
  }

  if (!isAiConfigured()) {
    const err = new ApiError(
      503,
      "AI credentials are missing or disabled. Set ENABLE_AI_FEATURES=true and OPENAI_API_KEY in backend/.env."
    );
    err.details = {
      code: "AI_NOT_CONFIGURED",
      setupRequired: ["ENABLE_AI_FEATURES=true", "OPENAI_API_KEY"],
    };
    throw err;
  }

  const baseURL = process.env.OPENAI_BASE_URL?.trim() || undefined;
  const timeout = Number(process.env.OPENAI_TIMEOUT_MS) || 30000;
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY.trim(),
    timeout,
    maxRetries: 1,
    ...(baseURL && { baseURL }),
  });
};

const getModelName = () => process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";

const invokeCompletion = async (client, payload) => {
  try {
    return await client.chat.completions.create(payload);
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err?.name === "APIConnectionTimeoutError" || err?.code === "ETIMEDOUT") {
      throw new ApiError(504, "AI provider request timed out. Please retry shortly.");
    }
    throw new ApiError(502, `AI provider request failed: ${err?.message || "Upstream error"}`);
  }
};

/**
 * Step 5: Extract atomic health claims from text content.
 */
export const extractHealthClaimsWithAI = async (textContent) => {
  const client = getLLMClient();
  const model = getModelName();

  const completion = await invokeCompletion(client, {
    model,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "Extract distinct, verifiable health claims from the user text. Return JSON: { claims: string[] } with 1 to 5 concise claims. Do not invent claims not present in the input.",
      },
      { role: "user", content: textContent.slice(0, 8000) },
    ],
  });

  const raw = completion.choices?.[0]?.message?.content;
  if (!raw) throw new ApiError(502, "AI provider returned an empty claim extraction response.");

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new ApiError(502, "AI provider returned invalid JSON during claim extraction.");
  }

  const claimsSchema = z.object({
    claims: z.array(z.string().trim().min(5)).min(1).max(6),
  });

  const validated = claimsSchema.safeParse(parsed);
  if (!validated.success) {
    return [textContent.slice(0, 500)];
  }
  return validated.data.claims;
};

export const sanitizeClaimsAgainstRetrievedEvidence = ({
  parsedPayload,
  retrievedEvidence = [],
  retrievalNotes = [],
}) => {
  const validated = structuredFactCheckZod.safeParse(parsedPayload);
  if (!validated.success) {
    throw new ApiError(
      502,
      "AI evaluation output failed structured schema validation.",
      validated.error.issues
    );
  }

  // Enforce citation integrity: strip any URL not present in retrievedEvidence
  const retrievedByUrl = new Map(retrievedEvidence.map((item) => [item.url, item]));

  const sanitizedClaims = validated.data.claims.map((claim) => {
    const filterVerified = (list) =>
      list
        .filter((ev) => ev.url && retrievedByUrl.has(ev.url))
        .map((ev) => ({
          ...ev,
          verifiedRetrieved: true,
          publicationDate: retrievedByUrl.get(ev.url)?.publicationDate || ev.publicationDate,
        }));

    const supporting = filterVerified(claim.supportingEvidence);
    const contradictory = filterVerified(claim.contradictoryEvidence);
    const verifiedUrls = claim.sourceUrls.filter((u) => retrievedByUrl.has(u));
    const verifiedDates = [
      ...new Set(
        [...supporting, ...contradictory]
          .map((e) => e.publicationDate)
          .filter(Boolean)
      ),
    ];

    const hasAnyEvidence = supporting.length > 0 || contradictory.length > 0;
    const safeClassification =
      !hasAnyEvidence &&
      (claim.classification === "Evidence Supported" ||
        claim.classification === "Partially Supported")
        ? "Insufficient Evidence"
        : claim.classification;

    const safeQuality = !hasAnyEvidence ? "Insufficient" : claim.evidenceQuality;

    const safeLimitations = [
      ...claim.limitations,
      ...(hasAnyEvidence
        ? []
        : ["No matching peer-reviewed records were retrieved from queried sources for this claim."]),
    ];

    const safeWarnings =
      claim.safetyWarnings.length > 0
        ? claim.safetyWarnings
        : [
            "Educational summary only. Not a medical diagnosis or treatment recommendation.",
          ];

    return {
      ...claim,
      classification: safeClassification,
      evidenceQuality: safeQuality,
      supportingEvidence: supporting,
      contradictoryEvidence: contradictory,
      sourceUrls: verifiedUrls,
      publicationDates: verifiedDates,
      limitations: [...new Set(safeLimitations)],
      safetyWarnings: safeWarnings,
    };
  });

  return {
    overallSummary: validated.data.overallSummary,
    limitations: [
      ...new Set([...validated.data.limitations, ...retrievalNotes]),
    ],
    claims: sanitizedClaims,
  };
};

/**
 * Step 7–9: Compare extracted claims strictly against retrieved medical evidence and validate output.
 */
export const evaluateClaimsAgainstEvidence = async ({
  claims,
  retrievedEvidence,
  retrievalNotes = [],
}) => {
  const client = getLLMClient();
  const model = getModelName();

  const completion = await invokeCompletion(client, {
    model,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: [
          "You are an educational medical fact-checking assistant. Never diagnose users or prescribe treatments.",
          "CRITICAL INTEGRITY RULES:",
          "1. Use ONLY the retrieved evidence items provided in the user prompt. NEVER invent medical citations, PMIDs, URLs, or publication dates.",
          "2. If retrievedEvidence is empty or does not directly address a claim, set classification to 'Insufficient Evidence' and evidenceQuality to 'Insufficient'.",
          "3. Classification MUST be one of: 'Evidence Supported', 'Partially Supported', 'Insufficient Evidence', 'Misleading or Potentially Harmful'.",
          "4. Return strict JSON matching: { overallSummary: string, limitations: string[], claims: [{ originalClaim, classification, explanation, supportingEvidence: [{source, title, summary, url, publicationDate}], contradictoryEvidence: [{source, title, summary, url, publicationDate}], evidenceQuality: 'High'|'Moderate'|'Low'|'Insufficient', sourceUrls: string[], publicationDates: string[], limitations: string[], safetyWarnings: string[] }] }.",
        ].join(" "),
      },
      {
        role: "user",
        content: JSON.stringify({
          claims,
          retrievedEvidence,
          retrievalNotes,
        }),
      },
    ],
  });

  const raw = completion.choices?.[0]?.message?.content;
  if (!raw) throw new ApiError(502, "AI provider returned an empty evaluation response.");

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new ApiError(502, "AI provider returned invalid JSON during evidence comparison.");
  }

  return sanitizeClaimsAgainstRetrievedEvidence({
    parsedPayload: parsed,
    retrievedEvidence,
    retrievalNotes,
  });
};

export const structuredProductAnalysisZod = z.object({
  summary: z.string().trim().min(10),
  formulationConsiderations: z.array(z.string().trim()).default([]),
  cautions: z.array(z.string().trim()).default([]),
  ingredientDetails: z
    .array(
      z.object({
        name: z.string().trim().min(1),
        ingredientFunction: z.string().trim().min(2),
        potentialBenefits: z.string().trim().min(2),
        potentialIrritation: z.string().trim().min(2),
        knownAllergenInfo: z.string().trim().min(2),
        specialPrecautions: z.string().trim().min(2),
        evidenceAvailability: z.enum([
          "Well-Documented",
          "Moderate / Formulation-Dependent",
          "Limited Evidence",
          "Insufficient Evidence",
        ]),
        sourceUrls: z.array(z.string().trim()).default([]),
      })
    )
    .min(1),
});

export const sanitizeProductAnalysisOutput = ({
  parsedPayload,
  retrievedReferences = [],
}) => {
  const validated = structuredProductAnalysisZod.safeParse(parsedPayload);
  if (!validated.success) {
    throw new ApiError(
      502,
      "AI product analysis output failed schema validation.",
      validated.error.issues
    );
  }

  const validUrls = new Set(retrievedReferences.map((r) => r.url));
  const sanitizedDetails = validated.data.ingredientDetails.map((item) => ({
    ...item,
    sourceUrls: item.sourceUrls.filter((u) => validUrls.has(u)),
  }));

  return {
    summary: validated.data.summary,
    formulationConsiderations: validated.data.formulationConsiderations,
    cautions: validated.data.cautions,
    ingredientDetails: sanitizedDetails,
    sourcesRetrieved: retrievedReferences,
    safetyNote:
      "Ingredient names alone do not make a product universally safe or unsafe. Suitability depends on concentration, formulation, leave-on vs. rinse-off exposure, allergies, and individual circumstances.",
  };
};

/**
 * Evaluates product ingredients using the configured LLM provider with strict Zod and citation validation.
 */
export const evaluateProductWithAI = async ({
  productName,
  brand,
  productType = "skincare",
  ingredients = [],
  retrievedReferences = [],
}) => {
  const client = getLLMClient();
  const model = getModelName();

  const completion = await invokeCompletion(client, {
    model,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: [
          "You are an educational cosmetic, skincare, and product ingredient literacy assistant.",
          "CRITICAL INTEGRITY RULES:",
          "1. NEVER label an entire product universally 'safe' or 'unsafe' based solely on ingredient names.",
          "2. Explicitly factor in concentration, formulation matrix, leave-on vs rinse-off exposure, individual allergies, and skin/health context.",
          "3. NEVER invent citations or URLs. Use ONLY URLs from retrievedReferences if citing external records; otherwise leave sourceUrls empty.",
          "4. Return strict JSON matching: { summary: string, formulationConsiderations: string[], cautions: string[], ingredientDetails: [{ name, ingredientFunction, potentialBenefits, potentialIrritation, knownAllergenInfo, specialPrecautions, evidenceAvailability: 'Well-Documented'|'Moderate / Formulation-Dependent'|'Limited Evidence'|'Insufficient Evidence', sourceUrls: string[] }] }.",
        ].join(" "),
      },
      {
        role: "user",
        content: JSON.stringify({
          productName,
          brand,
          productType,
          ingredients,
          retrievedReferences,
        }),
      },
    ],
  });

  const raw = completion.choices?.[0]?.message?.content;
  if (!raw) throw new ApiError(502, "AI provider returned an empty response.");

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new ApiError(502, "AI provider returned an invalid JSON payload.");
  }

  return sanitizeProductAnalysisOutput({
    parsedPayload: parsed,
    retrievedReferences,
  });
};

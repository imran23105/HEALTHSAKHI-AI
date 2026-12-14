/**
 * Clearly labelled Demo Preview samples shown only when external AI credentials
 * are unconfigured in backend/.env. Never shown as real user health records.
 */

export const DEMO_FACT_CHECK_SAMPLE = {
  isDemo: true,
  inputType: "text",
  inputSummary:
    "Sample Input (Demo Only): Warm lemon water detoxifies the liver, and high-dose vitamin C prevents all viral infections.",
  overallSummary:
    "CLEARLY LABELLED DEMO RESULT: Demonstrates the Arogya Guard report structure when AI credentials are not configured. No live LLM or external citation lookup was executed for this preview.",
  sourcesQueried: ["WHO", "ICMR", "MoHFW", "NICE", "PubMed", "Cochrane"],
  sourcesRetrieved: [],
  classifications: ["Partially Supported", "Misleading or Potentially Harmful"],
  extractedClaims: [
    {
      originalClaim:
        "Drinking warm lemon water first thing in the morning detoxifies the liver and melts body fat.",
      classification: "Misleading or Potentially Harmful",
      explanation:
        "Plain water supports normal hydration and lemon adds flavor and small amounts of vitamin C, but no beverage selectively detoxifies a healthy liver or directly melts body fat.",
      supportingEvidence: [
        {
          source: "Demo Illustration (Not Retrieved)",
          title: "Replacing sugary beverages with water supports hydration",
          summary:
            "Sample placeholder illustrating how supporting dietary context appears when retrieved.",
          url: "https://www.who.int/",
          publicationDate: "Demo Placeholder",
          verifiedRetrieved: false,
        },
      ],
      contradictoryEvidence: [
        {
          source: "Demo Illustration (Not Retrieved)",
          title: "Healthy hepatic clearance does not depend on detox drinks",
          summary:
            "Sample placeholder illustrating contradictory clinical consensus when retrieved.",
          url: "https://www.cochranelibrary.com/",
          publicationDate: "Demo Placeholder",
          verifiedRetrieved: false,
        },
      ],
      evidenceQuality: "Insufficient",
      sourceUrls: [],
      publicationDates: ["Demo Placeholder"],
      limitations: [
        "Demo preview only: live PubMed/Cochrane/WHO retrieval requires configuring OPENAI_API_KEY and ENABLE_AI_FEATURES=true.",
      ],
      safetyWarnings: [
        "Educational preview only. Frequent acidic drinks can irritate reflux or dental enamel; consult a healthcare professional for liver or metabolic concerns.",
      ],
    },
    {
      originalClaim:
        "Adequate hydration supports normal daily physical and cognitive functioning.",
      classification: "Evidence Supported",
      explanation:
        "Maintaining adequate fluid intake throughout the day supports normal thermoregulation, kidney function, and alertness.",
      supportingEvidence: [],
      contradictoryEvidence: [],
      evidenceQuality: "Moderate",
      sourceUrls: [],
      publicationDates: ["Demo Placeholder"],
      limitations: [
        "Individual fluid needs vary based on climate, activity level, and kidney or cardiac conditions.",
      ],
      safetyWarnings: [
        "Educational summary only. Individuals on fluid-restricted medical plans should follow their clinician's guidance.",
      ],
    },
  ],
  evidence: [],
  limitations: [
    "This is a clearly labelled offline demonstration report, not a live medical retrieval.",
  ],
  safetyDisclaimer:
    "Educational health literacy report only. Does not diagnose conditions or prescribe treatment.",
};

export const DEMO_PRODUCT_SAMPLE = {
  isDemo: true,
  productName: "Sample Gentle Barrier Serum",
  brand: "Demo Skincare Lab",
  productType: "Leave-on Skincare",
  ingredients: ["Aqua", "Niacinamide", "Glycerin", "Panthenol", "Phenoxyethanol"],
  analysis: {
    summary:
      "CLEARLY LABELLED DEMO RESULT: Illustrates ingredient-level analysis without calling live AI or labelling the product universally safe or unsafe. Suitability varies by concentration, formulation pH, and personal skin sensitivity.",
    formulationConsiderations: [
      "Leave-on skincare remains on the skin longer than rinse-off cleansers, increasing sensitivity to concentration and fragrance/preservative balance.",
      "Total active percentages are typically not listed on standard packaging; patch testing helps assess individual tolerance.",
    ],
    cautions: [
      "Perform a small patch test on the inner forearm before full-face application, especially on compromised skin barriers.",
    ],
    safetyNote:
      "Ingredient names alone do not make a product universally safe or unsafe. Suitability depends on concentration, formulation, exposure, allergies, and individual circumstances.",
    sourcesRetrieved: [],
    ingredientDetails: [
      {
        name: "Niacinamide",
        ingredientFunction: "Skin-conditioning vitamin B3 derivative",
        potentialBenefits:
          "Commonly included in leave-on skincare to support skin barrier lipids and even tone.",
        potentialIrritation:
          "Generally well-tolerated at moderate levels (2%–5%), though higher concentrations may cause temporary flushing or stinging in sensitive users.",
        knownAllergenInfo: "Uncommon contact allergen; isolated sensitivity is still possible.",
        specialPrecautions:
          "Introduce gradually if layering with strong exfoliating acids or retinoids.",
        evidenceAvailability: "Well-Documented",
        sourceUrls: [],
      },
      {
        name: "Glycerin",
        ingredientFunction: "Humectant / Moisturizer",
        potentialBenefits:
          "Draws water into the outer stratum corneum to reduce dryness.",
        potentialIrritation:
          "Low irritation potential across most skin types in balanced formulations.",
        knownAllergenInfo: "Rarely associated with allergic contact dermatitis.",
        specialPrecautions:
          "In very dry climates, humectants work best paired with occlusive emollients.",
        evidenceAvailability: "Well-Documented",
        sourceUrls: [],
      },
      {
        name: "Phenoxyethanol",
        ingredientFunction: "Preservative",
        potentialBenefits:
          "Prevents microbial and fungal spoilage in water-containing cosmetic formulas.",
        potentialIrritation:
          "Regulated at low preservative concentrations (typically <=1%); may sting around broken skin or eyes in sensitive individuals.",
        knownAllergenInfo:
          "Occasional contact sensitization reported in patch-test clinics.",
        specialPrecautions:
          "Avoid direct contact with eyes or open wounds; discontinue if persistent redness develops.",
        evidenceAvailability: "Moderate / Formulation-Dependent",
        sourceUrls: [],
      },
    ],
  },
};

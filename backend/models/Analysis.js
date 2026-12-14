import mongoose from "mongoose";

export const FACT_CHECK_CLASSIFICATIONS = [
  "Evidence Supported",
  "Partially Supported",
  "Insufficient Evidence",
  "Misleading or Potentially Harmful",
];

const evidenceItemSchema = new mongoose.Schema(
  {
    source: { type: String, required: true, trim: true, maxlength: 120 },
    title: { type: String, trim: true, maxlength: 400 },
    summary: { type: String, trim: true, maxlength: 1500 },
    url: { type: String, trim: true, maxlength: 600 },
    publicationDate: { type: String, trim: true, maxlength: 60 },
    verifiedRetrieved: { type: Boolean, default: false },
  },
  { _id: false }
);

const claimSchema = new mongoose.Schema(
  {
    originalClaim: { type: String, required: true, trim: true, maxlength: 800 },
    classification: {
      type: String,
      enum: FACT_CHECK_CLASSIFICATIONS,
      default: "Insufficient Evidence",
    },
    explanation: { type: String, trim: true, maxlength: 2000 },
    supportingEvidence: { type: [evidenceItemSchema], default: [] },
    contradictoryEvidence: { type: [evidenceItemSchema], default: [] },
    evidenceQuality: {
      type: String,
      enum: ["High", "Moderate", "Low", "Insufficient"],
      default: "Insufficient",
    },
    sourceUrls: { type: [{ type: String, trim: true, maxlength: 600 }], default: [] },
    publicationDates: { type: [{ type: String, trim: true, maxlength: 60 }], default: [] },
    limitations: { type: [{ type: String, trim: true, maxlength: 500 }], default: [] },
    safetyWarnings: { type: [{ type: String, trim: true, maxlength: 500 }], default: [] },
  },
  { _id: false }
);

const analysisSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    inputType: {
      type: String,
      enum: ["text", "url", "image", "screenshot", "video"],
      required: true,
      index: true,
    },
    inputSummary: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    extractedText: {
      type: String,
      trim: true,
      maxlength: 12000,
    },
    mediaUrl: {
      type: String,
      trim: true,
      maxlength: 600,
    },
    status: {
      type: String,
      enum: ["pending", "processing", "completed", "failed"],
      default: "completed",
      index: true,
    },
    processingStage: {
      type: String,
      trim: true,
      default: "completed",
      maxlength: 80,
    },
    errorMessage: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    overallSummary: {
      type: String,
      trim: true,
      maxlength: 2500,
    },
    extractedClaims: {
      type: [claimSchema],
      default: [],
    },
    classifications: {
      type: [String],
      default: [],
    },
    evidence: {
      type: [evidenceItemSchema],
      default: [],
    },
    sourcesQueried: {
      type: [{ type: String, trim: true }],
      default: [],
    },
    sourcesRetrieved: {
      type: [{ type: String, trim: true }],
      default: [],
    },
    limitations: {
      type: [{ type: String, trim: true, maxlength: 600 }],
      default: [],
    },
    safetyDisclaimer: {
      type: String,
      trim: true,
      default:
        "Educational health literacy report only. Does not diagnose conditions or prescribe treatment. Consult a qualified clinician for personal medical advice.",
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

analysisSchema.index({ userId: 1, createdAt: -1 });

const Analysis = mongoose.model("Analysis", analysisSchema);
export default Analysis;

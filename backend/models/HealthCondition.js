import mongoose from "mongoose";

const referenceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 240 },
    source: { type: String, trim: true, maxlength: 120 },
    url: { type: String, trim: true, maxlength: 500 },
  },
  { _id: false }
);

const healthConditionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Condition title is required."],
      trim: true,
      maxlength: [160, "Title cannot exceed 160 characters."],
    },
    slug: {
      type: String,
      required: [true, "Slug is required."],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    category: {
      type: String,
      trim: true,
      default: "General Wellness",
      index: true,
    },
    description: {
      type: String,
      required: [true, "Overview description is required."],
      trim: true,
      maxlength: [4000, "Description cannot exceed 4000 characters."],
    },
    overview: {
      type: String,
      trim: true,
      maxlength: [4000, "Overview cannot exceed 4000 characters."],
    },
    symptoms: {
      type: [{ type: String, trim: true, maxlength: 300 }],
      default: [],
    },
    riskFactors: {
      type: [{ type: String, trim: true, maxlength: 300 }],
      default: [],
    },
    diagnosticInfo: {
      type: [{ type: String, trim: true, maxlength: 400 }],
      default: [],
    },
    lifestyleGuidance: {
      type: [{ type: String, trim: true, maxlength: 400 }],
      default: [],
    },
    nutrition: {
      type: [{ type: String, trim: true, maxlength: 400 }],
      default: [],
    },
    exercise: {
      type: [{ type: String, trim: true, maxlength: 400 }],
      default: [],
    },
    sleepAndStress: {
      type: [{ type: String, trim: true, maxlength: 400 }],
      default: [],
    },
    treatmentOverview: {
      type: [{ type: String, trim: true, maxlength: 500 }],
      default: [],
    },
    whenToSeekAttention: {
      type: [{ type: String, trim: true, maxlength: 400 }],
      default: [],
    },
    references: {
      type: [referenceSchema],
      default: [],
    },
    published: {
      type: Boolean,
      default: false,
      index: true,
    },
    publishedAt: {
      type: Date,
    },
    reviewStatus: {
      type: String,
      enum: ["draft", "in_review", "approved", "archived"],
      default: "draft",
      index: true,
    },
    reviewNote: {
      type: String,
      trim: true,
      maxlength: 200,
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

healthConditionSchema.index({ published: 1, category: 1 });

const HealthCondition = mongoose.model("HealthCondition", healthConditionSchema);
export default HealthCondition;

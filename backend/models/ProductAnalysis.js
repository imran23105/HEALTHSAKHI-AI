import mongoose from "mongoose";

const ingredientDetailSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 140 },
    ingredientFunction: { type: String, trim: true, maxlength: 600 },
    potentialBenefits: { type: String, trim: true, maxlength: 800 },
    potentialIrritation: { type: String, trim: true, maxlength: 800 },
    knownAllergenInfo: { type: String, trim: true, maxlength: 800 },
    specialPrecautions: { type: String, trim: true, maxlength: 800 },
    evidenceAvailability: {
      type: String,
      enum: [
        "Well-Documented",
        "Moderate / Formulation-Dependent",
        "Limited Evidence",
        "Insufficient Evidence",
      ],
      default: "Limited Evidence",
    },
    sourceUrls: { type: [{ type: String, trim: true, maxlength: 500 }], default: [] },
  },
  { _id: false }
);

const retrievedSourceSchema = new mongoose.Schema(
  {
    ingredient: { type: String, trim: true, maxlength: 140 },
    source: { type: String, trim: true, maxlength: 100 },
    title: { type: String, trim: true, maxlength: 400 },
    url: { type: String, trim: true, maxlength: 500 },
    verifiedRetrieved: { type: Boolean, default: true },
  },
  { _id: false }
);

const productAnalysisSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    productName: {
      type: String,
      required: [true, "Product name is required."],
      trim: true,
      maxlength: [160, "Product name cannot exceed 160 characters."],
    },
    brand: {
      type: String,
      required: [true, "Brand name is required."],
      trim: true,
      maxlength: [120, "Brand name cannot exceed 120 characters."],
    },
    productType: {
      type: String,
      trim: true,
      default: "skincare",
      maxlength: 60,
    },
    ingredients: {
      type: [{ type: String, trim: true, maxlength: 140 }],
      default: [],
    },
    extractedLabelText: {
      type: String,
      trim: true,
      maxlength: 10000,
    },
    labelImageUrl: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    productPhotoUrl: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    analysis: {
      summary: { type: String, trim: true, maxlength: 2500 },
      formulationConsiderations: { type: [String], default: [] },
      ingredientDetails: { type: [ingredientDetailSchema], default: [] },
      cautions: { type: [String], default: [] },
      sourcesRetrieved: { type: [retrievedSourceSchema], default: [] },
      safetyNote: {
        type: String,
        trim: true,
        default:
          "Ingredient names alone do not make a product universally safe or unsafe. Suitability depends on concentration, formulation, rinse-off vs. leave-on exposure, allergies, and individual skin or health circumstances.",
      },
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

productAnalysisSchema.index({ userId: 1, createdAt: -1 });
productAnalysisSchema.index({ userId: 1, productName: "text", brand: "text" });

const ProductAnalysis = mongoose.model("ProductAnalysis", productAnalysisSchema);
export default ProductAnalysis;

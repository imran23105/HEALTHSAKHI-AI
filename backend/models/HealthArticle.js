import mongoose from "mongoose";

const referenceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 240 },
    source: { type: String, trim: true, maxlength: 120 },
    url: { type: String, trim: true, maxlength: 500 },
  },
  { _id: false }
);

const healthArticleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Article title is required."],
      trim: true,
      maxlength: [200, "Title cannot exceed 200 characters."],
    },
    slug: {
      type: String,
      required: [true, "Article slug is required."],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
      index: true,
    },
    tags: {
      type: [{ type: String, trim: true, maxlength: 60 }],
      default: [],
      index: true,
    },
    summary: {
      type: String,
      trim: true,
      maxlength: 600,
    },
    content: {
      type: String,
      required: [true, "Article content is required."],
      trim: true,
    },
    mealHighlights: {
      type: [{ type: String, trim: true, maxlength: 300 }],
      default: [],
    },
    allergyConsiderations: {
      type: [{ type: String, trim: true, maxlength: 300 }],
      default: [],
    },
    readTime: {
      type: String,
      trim: true,
      default: "5 min",
      maxlength: 30,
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
      enum: ["draft", "in_review", "approved"],
      default: "draft",
      index: true,
    },
    reviewNote: {
      type: String,
      trim: true,
      maxlength: 200,
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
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

healthArticleSchema.index({ published: 1, category: 1 });

const HealthArticle = mongoose.model("HealthArticle", healthArticleSchema);
export default HealthArticle;

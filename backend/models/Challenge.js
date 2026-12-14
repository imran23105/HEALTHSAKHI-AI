import mongoose from "mongoose";

const challengeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Challenge title is required."],
      trim: true,
      maxlength: [160, "Title cannot exceed 160 characters."],
    },
    description: {
      type: String,
      required: [true, "Description is required."],
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters."],
    },
    duration: {
      type: Number,
      required: true,
      min: [1, "Duration must be at least 1 day."],
      max: [365, "Duration cannot exceed 365 days."],
      default: 7,
    },
    difficulty: {
      type: String,
      enum: ["beginner", "moderate", "advanced"],
      default: "beginner",
      index: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
      index: true,
    },
    published: {
      type: Boolean,
      default: true,
      index: true,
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

challengeSchema.index({ published: 1, difficulty: 1, category: 1 });

const Challenge = mongoose.model("Challenge", challengeSchema);
export default Challenge;

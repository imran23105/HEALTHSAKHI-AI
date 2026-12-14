import mongoose from "mongoose";

const exercisePlanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Routine title is required."],
      trim: true,
      maxlength: [160, "Title cannot exceed 160 characters."],
    },
    category: {
      type: String,
      enum: ["Walking", "Strength", "Stretching", "Recovery", "Cardio", "Mobility", "Other"],
      default: "Walking",
    },
    difficulty: {
      type: String,
      enum: ["Beginner", "Moderate", "Advanced"],
      default: "Beginner",
    },
    duration: {
      type: String,
      trim: true,
      default: "20 min",
      maxlength: 40,
    },
    intensity: {
      type: String,
      trim: true,
      default: "Low–Moderate",
      maxlength: 40,
    },
    schedule: {
      type: String,
      trim: true,
      default: "Mon, Wed, Fri",
      maxlength: 80,
    },
    targetSessionsPerWeek: {
      type: Number,
      min: 1,
      max: 14,
      default: 3,
    },
    completedDates: {
      type: [{ type: String, trim: true }], // ISO YYYY-MM-DD dates for idempotent daily completion tracking
      default: [],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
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

exercisePlanSchema.index({ userId: 1, createdAt: -1 });

const ExercisePlan = mongoose.model("ExercisePlan", exercisePlanSchema);
export default ExercisePlan;

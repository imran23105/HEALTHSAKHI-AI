import mongoose from "mongoose";

const userChallengeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    challengeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Challenge",
      required: true,
      index: true,
    },
    startedAt: {
      type: Date,
      default: () => new Date(),
    },
    progress: {
      type: Number,
      min: 0,
      default: 0,
    },
    currentStreak: {
      type: Number,
      min: 0,
      default: 0,
    },
    longestStreak: {
      type: Number,
      min: 0,
      default: 0,
    },
    completedDays: {
      type: [Date],
      default: [],
    },
    lastCheckInDate: {
      type: String, // YYYY-MM-DD for streak calculation
      trim: true,
    },
    status: {
      type: String,
      enum: ["active", "completed", "paused"],
      default: "active",
      index: true,
    },
    completedAt: {
      type: Date,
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

userChallengeSchema.index({ userId: 1, challengeId: 1 }, { unique: true });

const UserChallenge = mongoose.model("UserChallenge", userChallengeSchema);
export default UserChallenge;

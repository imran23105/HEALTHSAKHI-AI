import mongoose from "mongoose";

const reminderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Reminder title is required."],
      trim: true,
      maxlength: [160, "Title cannot exceed 160 characters."],
    },
    type: {
      type: String,
      enum: [
        "medication",
        "exercise",
        "water",
        "sleep",
        "doctor_appointment",
        "general_wellness",
        "hydration",
        "movement",
        "nutrition",
        "checkup",
        "other",
      ],
      default: "general_wellness",
      index: true,
    },
    instructions: {
      type: String,
      trim: true,
      maxlength: [400, "Instructions cannot exceed 400 characters."],
      default: "",
    },
    date: {
      type: Date,
      default: () => new Date(),
      index: true,
    },
    time: {
      type: String,
      required: [true, "Reminder time is required."],
      trim: true,
      maxlength: 20,
    },
    repeatFrequency: {
      type: String,
      enum: ["once", "daily", "weekdays", "weekly"],
      default: "daily",
    },
    completed: {
      type: Boolean,
      default: false,
      index: true,
    },
    completedAt: {
      type: Date,
    },
    completionHistory: {
      type: [{ type: Date }],
      default: [],
    },
    lastNotifiedAt: {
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

reminderSchema.index({ userId: 1, completed: 1, date: 1 });

const Reminder = mongoose.model("Reminder", reminderSchema);
export default Reminder;

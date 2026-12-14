import mongoose from "mongoose";

const healthProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    ageRange: {
      type: String,
      trim: true,
      maxlength: [30, "Age range cannot exceed 30 characters."],
      default: "",
    },
    allergies: {
      type: [
        {
          type: String,
          trim: true,
          maxlength: 60,
        },
      ],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 30,
        message: "Cannot store more than 30 allergy entries.",
      },
    },
    healthPreferences: {
      type: [
        {
          type: String,
          trim: true,
          maxlength: 80,
        },
      ],
      default: [],
    },
    activityLevel: {
      type: String,
      enum: ["sedentary", "light", "moderate", "active"],
      default: "light",
    },
    dietaryPreferences: {
      type: [
        {
          type: String,
          trim: true,
          maxlength: 60,
        },
      ],
      default: [],
    },
    healthConcerns: {
      type: [
        {
          type: String,
          trim: true,
          maxlength: 100,
        },
      ],
      default: [],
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

const HealthProfile = mongoose.model("HealthProfile", healthProfileSchema);
export default HealthProfile;

import mongoose from "mongoose";
import { IANAZone } from "luxon";

const recurringTaskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },

    color: {
      type: String,
      match: /^#[0-9A-Fa-f]{6}$/,
      default: "#DBEAFE",
    },

    frequency: {
      type: String,
      enum: ["daily", "weekly", "monthly"],
      required: true,
    },

    interval: {
      type: Number,
      min: 1,
      max: 365,
      default: 1,
      validate: Number.isInteger,
    },

    weekdays: {
      type: [
        {
          type: Number,
          min: 1,
          max: 7,
          validate: Number.isInteger,
        },
      ],
      default: [],
      validate: {
        validator(value) {
          return (
            new Set(value).size === value.length &&
            (this.frequency !== "weekly" || value.length > 0)
          );
        },
        message: "Invalid recurrence weekdays",
      },
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      default: null,
    },

    nextRunAt: {
      type: Date,
      required: true,
    },

    timezone: {
      type: String,
      required: true,
      validate: {
        validator: (value) => IANAZone.isValidZone(value),
        message: "Invalid timezone",
      },
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

recurringTaskSchema.index({
  user: 1,
  isActive: 1,
  nextRunAt: 1,
});

const RecurringTask = mongoose.model(
  "RecurringTask",
  recurringTaskSchema
);

export default RecurringTask;
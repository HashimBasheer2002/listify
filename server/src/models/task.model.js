import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },

    status: {
      type: String,
      enum: ["pending", "in_progress", "completed"],
      default: "pending",
    },

    color: {
      type: String,
      match: /^#[0-9A-Fa-f]{6}$/,
      default: "#DBEAFE",
    },

    dueDate: {
      type: Date,
      default: null,
    },

    recurringTask: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RecurringTask",
      default: null,
    },

    occurrenceDate: {
      type: String,
      default: null,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
  },
  {
    timestamps: true,
  }
);

taskSchema.index({ user: 1, createdAt: -1 });

taskSchema.index({
  user: 1,
  status: 1,
  createdAt: -1,
});

taskSchema.index({
  user: 1,
  dueDate: 1,
});

taskSchema.index(
  {
    recurringTask: 1,
    occurrenceDate: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      recurringTask: { $type: "objectId" },
      occurrenceDate: { $type: "string" },
    },
  }
);

const Task = mongoose.model("Task", taskSchema);

export default Task;
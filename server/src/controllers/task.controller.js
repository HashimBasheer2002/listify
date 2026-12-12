import mongoose from "mongoose";
import Task from "../models/task.model.js";
import RecurringTask from "../models/recurring-task.model.js";
import { taskQuerySchema } from "../validators/task.validator.js";

import {
  createRecurringTask,
  syncRecurringTasks,
  updateRecurringSchedule,
  convertTaskToRecurring,
  restartRecurringSchedule,
} from "../services/recurrence.service.js";

const recurrenceFields =
  "title description color frequency interval weekdays startDate endDate nextRunAt timezone isActive";

export const createTask = async (req, res) => {
  const { recurrence, ...taskData } = req.body;

  let task;

  if (recurrence) {
    if (taskData.dueDate) {
      return res.status(400).json({
        success: false,
        message: "Use the recurrence start date for recurring tasks",
      });
    }

    try {
      task = await createRecurringTask(
        req.user._id,
        {
          ...taskData,
          recurrence,
        }
      );
    } catch (error) {
      if (error.statusCode === 400) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      throw error;
    }
  } else {
    task = await Task.create({
      ...taskData,
      user: req.user._id,
    });
  }

  await task.populate(
    "recurringTask",
    recurrenceFields
  );

  return res.status(201).json({
    success: true,
    message: "Task created successfully",
    data: task,
  });
};

export const getTasks = async (req, res) => {
  const result = taskQuerySchema.safeParse(req.query);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid query parameters",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  await syncRecurringTasks(req.user._id);

  const { status, search } = result.data;

  const filter = {
    user: req.user._id,
  };

  if (status) {
    filter.status = status;
  }

  if (search) {
    const escapedSearch = search.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    filter.$or = [
      {
        title: {
          $regex: escapedSearch,
          $options: "i",
        },
      },
      {
        description: {
          $regex: escapedSearch,
          $options: "i",
        },
      },
    ];
  }

  const tasks = await Task.find(filter)
    .populate("recurringTask", recurrenceFields)
    .sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    count: tasks.length,
    data: tasks,
  });
};

export const getTask = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid task ID",
    });
  }

  const task = await Task.findOne({
    _id: id,
    user: req.user._id,
  }).populate(
    "recurringTask",
    recurrenceFields
  );

  if (!task) {
    return res.status(404).json({
      success: false,
      message: "Task not found",
    });
  }

  return res.status(200).json({
    success: true,
    data: task,
  });
};

export const updateTask = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid task ID",
    });
  }

  const task = await Task.findOneAndUpdate(
    {
      _id: id,
      user: req.user._id,
    },
    {
      $set: req.body,
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  ).populate(
    "recurringTask",
    recurrenceFields
  );

  if (!task) {
    return res.status(404).json({
      success: false,
      message: "Task not found",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Task updated successfully",
    data: task,
  });
};

export const deleteTask = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid task ID",
    });
  }

  const task = await Task.findOneAndDelete({
    _id: id,
    user: req.user._id,
  });

  if (!task) {
    return res.status(404).json({
      success: false,
      message: "Task not found",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Task deleted successfully",
  });
};

export const updateTaskRecurrence = async (
  req,
  res
) => {
  const { id } = req.params;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid task ID",
    });
  }

  try {
    const result = await updateRecurringSchedule(
      req.user._id,
      id,
      req.body
    );

    await result.task.populate(
      "recurringTask",
      recurrenceFields
    );

    return res.status(200).json({
      success: true,
      message: "Recurring schedule updated successfully",
      data: result.task,
      recurrence: result.recurrence,
      removedOccurrences: result.removedOccurrences,
    });
  } catch (error) {
    if ([400, 404, 409].includes(error.statusCode)) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    throw error;
  }
};
export const convertTaskRecurrence = async (
  req,
  res
) => {
  const { id } = req.params;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid task ID",
    });
  }

  try {
    const task = await convertTaskToRecurring(
      req.user._id,
      id,
      req.body
    );

    await task.populate(
      "recurringTask",
      recurrenceFields
    );

    return res.status(200).json({
      success: true,
      message: "Task converted to recurring successfully",
      data: task,
    });
  } catch (error) {
    if ([400, 404, 409].includes(error.statusCode)) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    throw error;
  }
};
export const stopTaskRepeat = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid task ID",
    });
  }

  const task = await Task.findOne({
    _id: id,
    user: req.user._id,
  });

  if (!task) {
    return res.status(404).json({
      success: false,
      message: "Task not found",
    });
  }

  if (!task.recurringTask) {
    return res.status(400).json({
      success: false,
      message: "This task is not recurring",
    });
  }

  const recurrence = await RecurringTask.findOneAndUpdate(
    {
      _id: task.recurringTask,
      user: req.user._id,
    },
    {
      $set: {
        isActive: false,
      },
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  );

  if (!recurrence) {
    return res.status(404).json({
      success: false,
      message: "Recurring schedule not found",
    });
  }

  await task.populate(
    "recurringTask",
    recurrenceFields
  );

  return res.status(200).json({
    success: true,
    message: "Task repetition stopped successfully",
    data: task,
  });
};

export const restartTaskRepeat = async (
  req,
  res
) => {
  const { id } = req.params;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid task ID",
    });
  }

  try {
    const task = await restartRecurringSchedule(
      req.user._id,
      id,
      req.body
    );

    await task.populate(
      "recurringTask",
      recurrenceFields
    );

    return res.status(200).json({
      success: true,
      message: "Task repetition restarted successfully",
      data: task,
    });
  } catch (error) {
    if ([400, 404, 409].includes(error.statusCode)) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    throw error;
  }
};
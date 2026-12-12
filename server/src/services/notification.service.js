import Notification from "../models/notification.model.js";
import Task from "../models/task.model.js";

import {
  NOTIFICATION_TYPES,
  NOTIFICATION_CONFIG,
} from "../constants/notification.constants.js";

const MINUTE_IN_MS = 60 * 1000;

export async function createNotification(
  data,
  session = null
) {
  const filter = {
    user: data.user,
    eventKey: data.eventKey,
  };

  try {
    return await Notification.findOneAndUpdate(
      filter,
      {
        $setOnInsert: {
          ...data,
          isRead: false,
          readAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
      {
        upsert: true,
        returnDocument: "after",
        runValidators: true,
        setDefaultsOnInsert: true,
        timestamps: false,
        session,
      }
    );
  } catch (error) {
    if (error.code === 11000 && !session) {
      return Notification.findOne(filter);
    }

    throw error;
  }
}

export async function notifyRecurringTaskCreated(
  task,
  session = null
) {
  if (!task.recurringTask) return null;

  return createNotification(
    {
      user: task.user,
      task: task._id,
      type: NOTIFICATION_TYPES.RECURRING_TASK_CREATED,
      title: "New recurring task",
      message: `"${task.title}" is ready as a new recurring task.`,
      eventKey: `recurring-created:${task._id}`,
    },
    session
  );
}

export async function syncTaskNotifications(
  userId,
  now = new Date()
) {
  const reminderLimit = new Date(
    now.getTime() +
      NOTIFICATION_CONFIG.REMINDER_MINUTES *
        MINUTE_IN_MS
  );

  const overdueLimit = new Date(
    now.getTime() -
      NOTIFICATION_CONFIG.OVERDUE_MINUTES *
        MINUTE_IN_MS
  );

  const tasks = await Task.find({
    user: userId,
    status: {
      $in: ["pending", "in_progress"],
    },
    dueDate: {
      $type: "date",
      $lte: reminderLimit,
    },
  })
    .select("_id user title dueDate status")
    .lean();

  if (!tasks.length) return 0;

  const operations = tasks.map((task) => {
    const isOverdue =
      task.dueDate.getTime() <=
      overdueLimit.getTime();

    const type = isOverdue
      ? NOTIFICATION_TYPES.TASK_OVERDUE
      : NOTIFICATION_TYPES.TASK_DUE;

    const eventKey = `${type}:${task._id}:${task.dueDate.toISOString()}`;

    let title;
    let message;

    if (isOverdue) {
      title = "Task overdue";
      message = `"${task.title}" is overdue and has not been completed.`;
    } else {
      title = "Task reminder";
      message = `"${task.title}" is due soon or has reached its scheduled time.`;
    }

    return {
      updateOne: {
        filter: {
          user: userId,
          eventKey,
        },
        update: {
          $setOnInsert: {
            user: userId,
            task: task._id,
            type,
            title,
            message,
            eventKey,
            isRead: false,
            readAt: null,
            createdAt: now,
            updatedAt: now,
          },
        },
        upsert: true,
        timestamps: false,
      },
    };
  });

  try {
    const result = await Notification.bulkWrite(
      operations,
      {
        ordered: false,
      }
    );

    return result.upsertedCount;
  } catch (error) {
    const writeErrors = error.writeErrors || [];

    const onlyDuplicateErrors =
      writeErrors.length > 0 &&
      writeErrors.every(
        (item) => item.code === 11000
      );

    if (onlyDuplicateErrors) {
      return error.result?.upsertedCount ?? 0;
    }

    throw error;
  }
}
import Task from "../models/task.model.js";
import RecurringTask from "../models/recurring-task.model.js";

import {
  calculateFirstOccurrence,
  calculateNextOccurrence,
  getOccurrenceDate,
} from "../utils/recurrence.js";

import {
  notifyRecurringTaskCreated,
} from "./notification.service.js";

const MAX_OCCURRENCES_PER_SYNC = 100;

function createServiceError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

async function runTransaction(callback) {
  const session = await RecurringTask.startSession();

  try {
    return await session.withTransaction(() =>
      callback(session)
    );
  } finally {
    await session.endSession();
  }
}

async function createOccurrence(
  recurrence,
  scheduledDate,
  status = "pending",
  session = null,
  notify = false
) {
  const occurrenceDate = getOccurrenceDate(
    scheduledDate,
    recurrence.timezone
  );

  const filter = {
    user: recurrence.user,
    recurringTask: recurrence._id,
    occurrenceDate,
  };

  const now = new Date();

  const result = await Task.findOneAndUpdate(
    filter,
    {
      $setOnInsert: {
        ...filter,
        title: recurrence.title,
        description: recurrence.description,
        color: recurrence.color,
        status,
        dueDate: scheduledDate,
        createdAt: now,
        updatedAt: now,
      },
    },
    {
      upsert: true,
      returnDocument: "after",
      runValidators: true,
      setDefaultsOnInsert: true,
      timestamps: false,
      includeResultMetadata: true,
      session,
    }
  );

  const task = result.value;

  const isNewOccurrence =
    result.lastErrorObject?.updatedExisting === false;

  if (notify && isNewOccurrence && task) {
    await notifyRecurringTaskCreated(
      task,
      session
    );
  }

  return task;
}

async function advanceSchedule(
  recurrence,
  scheduledDate,
  session
) {
  const nextOccurrence = calculateNextOccurrence(
    recurrence,
    scheduledDate
  );

  const result = await RecurringTask.updateOne(
    {
      _id: recurrence._id,
      user: recurrence.user,
      isActive: true,
      nextRunAt: scheduledDate,
    },
    {
      $set: {
        nextRunAt: nextOccurrence || scheduledDate,
        isActive: Boolean(nextOccurrence),
      },
    },
    {
      session,
      runValidators: true,
    }
  );

  return result.modifiedCount === 1;
}

async function findOwnedTask(
  userId,
  taskId,
  session
) {
  const task = await Task.findOne({
    _id: taskId,
    user: userId,
  }).session(session);

  if (!task) {
    throw createServiceError("Task not found", 404);
  }

  return task;
}

async function findOwnedRecurrence(
  userId,
  recurrenceId,
  session
) {
  const recurrence = await RecurringTask.findOne({
    _id: recurrenceId,
    user: userId,
  }).session(session);

  if (!recurrence) {
    throw createServiceError(
      "Recurring schedule not found",
      404
    );
  }

  return recurrence;
}

function calculateFutureOccurrence(
  configuration,
  now
) {
  const nextOccurrence = calculateNextOccurrence(
    configuration,
    new Date(now.getTime() - 1)
  );

  if (!nextOccurrence) {
    throw createServiceError(
      "The schedule has no valid future occurrences"
    );
  }

  return nextOccurrence;
}

export async function createRecurringTask(
  userId,
  taskData
) {
  const {
    recurrence: configuration,
    title,
    description,
    color,
    status,
  } = taskData;

  const firstOccurrence = calculateFirstOccurrence(
    configuration
  );

  if (!firstOccurrence) {
    throw createServiceError(
      "The recurrence has no valid occurrence within the selected date range"
    );
  }

  const taskId = await runTransaction(
    async (session) => {
      const [recurrence] = await RecurringTask.create(
        [
          {
            ...configuration,
            user: userId,
            title,
            description,
            color,
            nextRunAt: firstOccurrence,
          },
        ],
        { session }
      );

      const task = await createOccurrence(
        recurrence,
        firstOccurrence,
        status,
        session
      );

      await advanceSchedule(
        recurrence,
        firstOccurrence,
        session
      );

      return task._id;
    }
  );

  return Task.findOne({
    _id: taskId,
    user: userId,
  });
}

export async function updateRecurringSchedule(
  userId,
  taskId,
  data
) {
  const now = new Date();

  const result = await runTransaction(
    async (session) => {
      const task = await findOwnedTask(
        userId,
        taskId,
        session
      );

      if (!task.recurringTask) {
        throw createServiceError(
          "This task is not recurring"
        );
      }

      const recurrence = await findOwnedRecurrence(
        userId,
        task.recurringTask,
        session
      );

      if (!recurrence.isActive) {
        throw createServiceError(
          "Restart this recurrence before editing its schedule",
          409
        );
      }

      const configuration = data.recurrence;

      const firstFutureOccurrence =
        calculateFutureOccurrence(
          configuration,
          now
        );

      recurrence.set({
        ...configuration,
        title: data.title ?? recurrence.title,
        description:
          data.description ?? recurrence.description,
        color: data.color ?? recurrence.color,
        nextRunAt: firstFutureOccurrence,
      });

      await recurrence.save({ session });

      const deletionResult = await Task.deleteMany(
        {
          user: userId,
          recurringTask: recurrence._id,
          status: "pending",
          dueDate: { $gte: now },
        },
        { session }
      );

      const nextTask = await createOccurrence(
        recurrence,
        firstFutureOccurrence,
        "pending",
        session
      );

      await advanceSchedule(
        recurrence,
        firstFutureOccurrence,
        session
      );

      return {
        recurrenceId: recurrence._id,
        nextTaskId: nextTask._id,
        removedOccurrences:
          deletionResult.deletedCount,
      };
    }
  );

  const recurrence = await RecurringTask.findOne({
    _id: result.recurrenceId,
    user: userId,
  });

  const task = await Task.findOne({
    _id: result.nextTaskId,
    user: userId,
  });

  return {
    recurrence,
    task,
    removedOccurrences: result.removedOccurrences,
  };
}

export async function convertTaskToRecurring(
  userId,
  taskId,
  data
) {
  const configuration = data.recurrence;

  const firstOccurrence = calculateFirstOccurrence(
    configuration
  );

  if (!firstOccurrence) {
    throw createServiceError(
      "The recurrence has no valid occurrence within the selected date range"
    );
  }

  const result = await runTransaction(
    async (session) => {
      const task = await findOwnedTask(
        userId,
        taskId,
        session
      );

      if (task.recurringTask) {
        throw createServiceError(
          "This task already belongs to a recurring series",
          409
        );
      }

      if (task.status === "completed") {
        throw createServiceError(
          "Mark this task as pending before converting it to a recurring task",
          409
        );
      }

      const [recurrence] = await RecurringTask.create(
        [
          {
            ...configuration,
            user: userId,
            title: task.title,
            description: task.description,
            color: task.color,
            nextRunAt: firstOccurrence,
          },
        ],
        { session }
      );

      task.set({
        recurringTask: recurrence._id,
        occurrenceDate: getOccurrenceDate(
          firstOccurrence,
          recurrence.timezone
        ),
        dueDate: firstOccurrence,
      });

      await task.save({ session });

      await advanceSchedule(
        recurrence,
        firstOccurrence,
        session
      );

      return task._id;
    }
  );

  return Task.findOne({
    _id: result,
    user: userId,
  });
}

export async function restartRecurringSchedule(
  userId,
  taskId,
  data = {}
) {
  const now = new Date();

  const result = await runTransaction(
    async (session) => {
      const task = await findOwnedTask(
        userId,
        taskId,
        session
      );

      if (!task.recurringTask) {
        throw createServiceError(
          "This task is not recurring"
        );
      }

      const recurrence = await findOwnedRecurrence(
        userId,
        task.recurringTask,
        session
      );

      if (recurrence.isActive) {
        throw createServiceError(
          "This recurring schedule is already active",
          409
        );
      }

      const configuration = data.recurrence ?? {
        frequency: recurrence.frequency,
        interval: recurrence.interval,
        weekdays: recurrence.weekdays,
        startDate: recurrence.startDate,
        endDate: recurrence.endDate,
        timezone: recurrence.timezone,
      };

      const firstFutureOccurrence =
        calculateFutureOccurrence(
          configuration,
          now
        );

      recurrence.set({
        ...configuration,
        nextRunAt: firstFutureOccurrence,
        isActive: true,
      });

      await recurrence.save({ session });

      if (data.recurrence) {
        await Task.deleteMany(
          {
            user: userId,
            recurringTask: recurrence._id,
            status: "pending",
            dueDate: { $gte: now },
          },
          { session }
        );
      }

      const nextTask = await createOccurrence(
        recurrence,
        firstFutureOccurrence,
        "pending",
        session
      );

      await advanceSchedule(
        recurrence,
        firstFutureOccurrence,
        session
      );

      return nextTask._id;
    }
  );

  return Task.findOne({
    _id: result,
    user: userId,
  });
}

export async function syncRecurringTasks(
  userId,
  now = new Date()
) {
  let processedCount = 0;

  const session = await RecurringTask.startSession();

  try {
    while (
      processedCount < MAX_OCCURRENCES_PER_SYNC
    ) {
      const processed = await session.withTransaction(
        async () => {
          const recurrence = await RecurringTask.findOne({
            user: userId,
            isActive: true,
            nextRunAt: { $lte: now },
          })
            .sort({ nextRunAt: 1, _id: 1 })
            .session(session);

          if (!recurrence) {
            return false;
          }

          const scheduledDate = recurrence.nextRunAt;

          const advanced = await advanceSchedule(
            recurrence,
            scheduledDate,
            session
          );

          if (!advanced) {
            return false;
          }

          await createOccurrence(
            recurrence,
            scheduledDate,
            "pending",
            session,
            true
          );

          return true;
        }
      );

      if (!processed) {
        break;
      }

      processedCount += 1;
    }

    return processedCount;
  } finally {
    await session.endSession();
  }
}
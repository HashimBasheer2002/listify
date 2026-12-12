import { z } from "zod";
import { DateTime, IANAZone } from "luxon";

const dateTimeSchema = z
  .string()
  .refine(
    (value) =>
      /(?:Z|[+-]\d{2}:\d{2})$/.test(value) &&
      DateTime.fromISO(value, { setZone: true }).isValid,
    "Invalid date and time"
  );

const timezoneSchema = z
  .string()
  .refine(
    (value) => IANAZone.isValidZone(value),
    "Invalid timezone"
  );

const recurrenceSchema = z
  .object({
    frequency: z.enum([
      "daily",
      "weekly",
      "monthly",
    ]),

    interval: z
      .number()
      .int()
      .min(1)
      .max(365)
      .default(1),

    weekdays: z
      .array(z.number().int().min(1).max(7))
      .max(7)
      .default([]),

    startDate: dateTimeSchema,

    endDate: dateTimeSchema.nullable().default(null),

    timezone: timezoneSchema,
  })
  .strict()
  .superRefine((data, ctx) => {
    if (
      data.frequency === "weekly" &&
      data.weekdays.length === 0
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["weekdays"],
        message: "Select at least one weekday",
      });
    }

    if (
      new Set(data.weekdays).size !== data.weekdays.length
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["weekdays"],
        message: "Duplicate weekdays are not allowed",
      });
    }

    if (
      data.frequency !== "weekly" &&
      data.weekdays.length > 0
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["weekdays"],
        message: "Weekdays are only allowed for weekly recurrence",
      });
    }

    if (
      data.endDate &&
      DateTime.fromISO(data.endDate).toMillis() <
        DateTime.fromISO(data.startDate).toMillis()
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "End date cannot be before start date",
      });
    }
  });

const taskFields = {
  title: z
    .string()
    .trim()
    .min(1, "Task title is required")
    .max(150, "Title is too long"),

  description: z
    .string()
    .trim()
    .max(2000, "Description is too long"),

  status: z.enum([
    "pending",
    "in_progress",
    "completed",
  ]),

  color: z
    .string()
    .regex(
      /^#[0-9A-Fa-f]{6}$/,
      "Invalid color format"
    ),

  dueDate: dateTimeSchema.nullable(),
};

export const createTaskSchema = z.object({
  title: taskFields.title,
  description: taskFields.description.default(""),
  status: taskFields.status.default("pending"),
  color: taskFields.color.default("#DBEAFE"),
  dueDate: taskFields.dueDate.default(null),
  recurrence: recurrenceSchema.nullable().default(null),
});

export const updateTaskSchema = z
  .object(taskFields)
  .partial()
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field must be provided"
  );

export const updateRecurrenceSchema = z
  .object({
    title: taskFields.title.optional(),
    description: taskFields.description.optional(),
    color: taskFields.color.optional(),
    recurrence: recurrenceSchema,
  })
  .strict();

export const convertToRecurringSchema = z
  .object({
    recurrence: recurrenceSchema,
  })
  .strict();

export const restartRecurrenceSchema = z
  .object({
    recurrence: recurrenceSchema.optional(),
  })
  .strict();

export const taskQuerySchema = z.object({
  status: taskFields.status.optional(),
  search: z.string().trim().max(100).optional(),
});
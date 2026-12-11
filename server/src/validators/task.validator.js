
import { z } from "zod";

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
};

export const createTaskSchema = z.object({
  title: taskFields.title,
  description: taskFields.description.default(""),
  status: taskFields.status.default("pending"),
  color: taskFields.color.default("#DBEAFE"),
});

export const updateTaskSchema = z
  .object(taskFields)
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field must be provided"
  );

export const taskQuerySchema = z.object({
  status: taskFields.status.optional(),
  search: z.string().trim().max(100).optional(),
});

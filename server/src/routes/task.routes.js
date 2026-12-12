import { Router } from "express";

import {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
  stopTaskRepeat,
  updateTaskRecurrence,
  convertTaskRecurrence,
  restartTaskRepeat,
} from "../controllers/task.controller.js";

import {
  createTaskSchema,
  updateTaskSchema,
  updateRecurrenceSchema,
  convertToRecurringSchema,
  restartRecurrenceSchema,
} from "../validators/task.validator.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

const router = Router();

router.use(authenticate);

router
  .route("/")
  .get(getTasks)
  .post(validate(createTaskSchema), createTask);

router
  .route("/:id/recurrence")
  .patch(
    validate(updateRecurrenceSchema),
    updateTaskRecurrence
  )
  .post(
    validate(convertToRecurringSchema),
    convertTaskRecurrence
  );

router.patch(
  "/:id/stop-repeat",
  stopTaskRepeat
);

router.patch(
  "/:id/restart-repeat",
  validate(restartRecurrenceSchema),
  restartTaskRepeat
);

router
  .route("/:id")
  .get(getTask)
  .patch(validate(updateTaskSchema), updateTask)
  .delete(deleteTask);

export default router;
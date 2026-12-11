
import { Router } from "express";

import {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
} from "../controllers/task.controller.js";

import {
  createTaskSchema,
  updateTaskSchema,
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
  .route("/:id")
  .get(getTask)
  .patch(validate(updateTaskSchema), updateTask)
  .delete(deleteTask);

export default router;

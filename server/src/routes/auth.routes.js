
import { Router } from "express";

import {
  register,
  login,
  getMe,
  logout,
} from "../controllers/auth.controller.js";

import {
  registerSchema,
  loginSchema,
} from "../validators/auth.validator.js";

import { validate } from "../middleware/validate.middleware.js";
import { authLimiter } from "../middleware/rate-limit.middleware.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

router.post(
  "/register",
  authLimiter,
  validate(registerSchema),
  register
);

router.post(
  "/login",
  authLimiter,
  validate(loginSchema),
  login
);

router.get("/me", authenticate, getMe);

router.post("/logout", logout);

export default router;

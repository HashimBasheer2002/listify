import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";

import corsOptions from "./config/cors.js";

import authRoutes from "./routes/auth.routes.js";
import taskRoutes from "./routes/task.routes.js";
import notificationRoutes from "./routes/notification.routes.js";

import { csrfProtection } from "./middleware/csrf.middleware.js";

import {
  notFound,
  errorHandler,
} from "./middleware/error.middleware.js";

const app = express();

app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: "16kb" }));
app.use(cookieParser());
app.use(csrfProtection);

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Listify API is running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/notifications", notificationRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
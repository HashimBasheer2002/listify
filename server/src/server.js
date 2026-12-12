import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/db.js";
import User from "./models/user.model.js";
import Task from "./models/task.model.js";
import RecurringTask from "./models/recurring-task.model.js";
import Notification from "./models/notification.model.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (
      !process.env.JWT_SECRET ||
      Buffer.byteLength(process.env.JWT_SECRET, "utf8") < 32
    ) {
      throw new Error(
        "JWT_SECRET must contain at least 32 bytes"
      );
    }

    await connectDB();

    await Promise.all([
      User.init(),
      Task.init(),
      RecurringTask.init(),
      Notification.init(),
    ]);

    app.listen(PORT, () => {
      console.log(`Listify server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
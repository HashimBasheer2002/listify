import { useEffect, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";
import { LoaderCircle, Pencil } from "lucide-react";
import { toast } from "react-toastify";

import DashboardLayout from "../layouts/DashboardLayout";
import TaskForm from "../components/tasks/TaskForm";
import { taskService } from "../services/task.service";
import { getApiError } from "../utils/api-error";

export default function EditTask() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [task, setTask] = useState(null);
  const [taskCount, setTaskCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    const fetchTask = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await taskService.getTask(id);

        if (active) {
          setTask(response.data);
        }
      } catch (error) {
        if (active) {
          setError(
            getApiError(error, "Unable to load task")
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchTask();

    taskService
      .getTasks()
      .then((response) => {
        if (active) {
          setTaskCount(
            response.count ?? response.data.length
          );
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [id]);

  const handleUpdate = async (
    values,
    scope = "single"
  ) => {
    setSubmitting(true);

    try {
      let response;
      let successMessage;

      switch (scope) {
        case "single":
          response = await taskService.updateTask(
            id,
            values
          );

          successMessage =
            "Task updated successfully";
          break;

        case "series":
          response = await taskService.updateRecurrence(
            id,
            values
          );

          successMessage =
            "Recurring schedule updated successfully";
          break;

        case "convert":
          response = await taskService.convertToRecurring(
            id,
            values
          );

          successMessage =
            "Task converted to recurring successfully";
          break;

        case "restart":
          response = await taskService.restartRepeat(
            id,
            values
          );

          successMessage =
            "Task repetition restarted successfully";
          break;

        default:
          throw new Error("Invalid editing operation");
      }

      toast.success(
        response.message || successMessage
      );

      navigate("/dashboard", { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout taskCount={taskCount}>
      <div className="mb-6 flex items-center gap-3 sm:mb-8 sm:gap-4">
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
          Edit Task
        </h1>

        <Pencil size={22} className="shrink-0" />
      </div>

      {loading ? (
        <div className="flex justify-center py-24">
          <LoaderCircle
            size={28}
            className="animate-spin text-primary"
          />
        </div>
      ) : error ? (
        <div className="space-y-4 py-16 text-center">
          <p className="text-sm text-muted">
            {error}
          </p>

          <Link
            to="/dashboard"
            className="text-sm text-primary hover:underline"
          >
            Back to dashboard
          </Link>
        </div>
      ) : task ? (
        <TaskForm
          key={id}
          mode="edit"
          initialValues={task}
          onSubmit={handleUpdate}
          submitting={submitting}
        />
      ) : null}
    </DashboardLayout>
  );
}
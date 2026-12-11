
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, LoaderCircle, ListTodo } from "lucide-react";
import { toast } from "react-toastify";

import DashboardLayout from "../layouts/DashboardLayout";
import TaskCard from "../components/tasks/TaskCard";
import FloatingActionButton from "../components/common/FloatingActionButton";
import ConfirmDialog from "../components/common/ConfirmDialog";

import { taskService } from "../services/task.service";
import { getApiError } from "../utils/api-error";

export default function Dashboard() {
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingIds, setUpdatingIds] = useState([]);
  const [retryCount, setRetryCount] = useState(0);

  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;

    const fetchTasks = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await taskService.getTasks();

        if (active) {
          setTasks(response.data);
        }
      } catch (error) {
        if (active) {
          setError(
            getApiError(error, "Unable to load tasks")
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchTasks();

    return () => {
      active = false;
    };
  }, [retryCount]);

  const handleToggle = async (task) => {
    if (updatingIds.includes(task._id)) return;

    const status =
      task.status === "completed"
        ? "pending"
        : "completed";

    setUpdatingIds((previous) => [
      ...previous,
      task._id,
    ]);

    try {
      const response = await taskService.updateTask(
        task._id,
        { status }
      );

      setTasks((previous) =>
        previous.map((item) =>
          item._id === task._id
            ? { ...item, ...response.data, status }
            : item
        )
      );

      toast.success(
        status === "completed"
          ? "Task completed"
          : "Task marked as pending"
      );
    } catch (error) {
      toast.error(
        getApiError(error, "Unable to update task")
      );
    } finally {
      setUpdatingIds((previous) =>
        previous.filter((id) => id !== task._id)
      );
    }
  };

  const handleDelete = (task) => {
    setTaskToDelete(task);
  };

  const handleCancelDelete = () => {
    if (!deleting) {
      setTaskToDelete(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete || deleting) return;

    setDeleting(true);

    try {
      await taskService.deleteTask(taskToDelete._id);

      setTasks((previous) =>
        previous.filter(
          (item) => item._id !== taskToDelete._id
        )
      );

      setTaskToDelete(null);

      toast.success("Task deleted successfully");
    } catch (error) {
      toast.error(
        getApiError(error, "Unable to delete task")
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleEdit = (task) => {
    navigate(`/tasks/${task._id}/edit`);
  };

  const handleCreate = () => {
    navigate("/tasks/new");
  };

  return (
    <DashboardLayout taskCount={tasks.length}>
      <section>
        <div className="mb-7">
          <h1 className="text-2xl font-bold tracking-tight">
            Today
          </h1>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24">
            <LoaderCircle
              size={28}
              className="animate-spin text-primary"
            />
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-4 py-20 text-center">
            <p className="text-sm text-muted">
              {error}
            </p>

            <button
              type="button"
              onClick={() =>
                setRetryCount((previous) => previous + 1)
              }
              className="text-sm font-medium text-primary hover:underline"
            >
              Try again
            </button>
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-24 text-muted">
            <ListTodo size={42} strokeWidth={1.3} />

            <h2 className="text-sm font-medium text-heading">
              No tasks yet
            </h2>

            <p className="text-xs">
              Your tasks will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onToggle={handleToggle}
                onEdit={handleEdit}
                onDelete={handleDelete}
                updating={updatingIds.includes(task._id)}
              />
            ))}
          </div>
        )}
      </section>

      <FloatingActionButton
        icon={Plus}
        label="Create new task"
        onClick={handleCreate}
      />

      <ConfirmDialog
        open={Boolean(taskToDelete)}
        title="Delete task?"
        description={
          <>
            Are you sure you want to delete{" "}
            <span className="font-semibold text-heading">
              "{taskToDelete?.title}"
            </span>
            ? This action cannot be undone.
          </>
        }
        confirmLabel="Delete task"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
        loading={deleting}
      />
    </DashboardLayout>
  );
}

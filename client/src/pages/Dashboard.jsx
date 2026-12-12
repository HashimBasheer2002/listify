import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  LoaderCircle,
  ListTodo,
  Repeat1,
} from "lucide-react";
import { toast } from "react-toastify";

import DashboardLayout from "../layouts/DashboardLayout";
import TaskCard from "../components/tasks/TaskCard";
import FloatingActionButton from "../components/common/FloatingActionButton";
import ConfirmDialog from "../components/common/ConfirmDialog";

import { taskService } from "../services/task.service";
import { getApiError } from "../utils/api-error";
import { groupTasksByDate } from "../utils/task-grouping";

export default function Dashboard() {
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingIds, setUpdatingIds] = useState([]);
  const [retryCount, setRetryCount] = useState(0);

  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [taskToStop, setTaskToStop] = useState(null);
  const [stopping, setStopping] = useState(false);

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
            ? {
                ...item,
                ...response.data,
                recurringTask: item.recurringTask,
                status,
              }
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

  const handleStopRepeat = (task) => {
    if (!task.recurringTask?.isActive) return;

    setTaskToStop(task);
  };

  const handleCancelStop = () => {
    if (!stopping) {
      setTaskToStop(null);
    }
  };

  const handleConfirmStop = async () => {
    if (!taskToStop || stopping) return;

    setStopping(true);

    try {
      const response = await taskService.stopRepeat(
        taskToStop._id
      );

      const updatedRecurrence =
        response.data.recurringTask;

      setTasks((previous) =>
        previous.map((item) =>
          item.recurringTask?._id ===
          updatedRecurrence._id
            ? {
                ...item,
                recurringTask: updatedRecurrence,
              }
            : item
        )
      );

      setTaskToStop(null);

      toast.success(
        "Task repetition stopped successfully"
      );
    } catch (error) {
      toast.error(
        getApiError(
          error,
          "Unable to stop task repetition"
        )
      );
    } finally {
      setStopping(false);
    }
  };

  const handleEdit = (task) => {
    navigate(`/tasks/${task._id}/edit`);
  };

  const handleCreate = () => {
    navigate("/tasks/new");
  };

  const groupedTasks = groupTasksByDate(tasks);

  const taskSections = [
    {
      key: "today",
      title: "Today",
      tasks: groupedTasks.today,
    },
    {
      key: "upcoming",
      title: "Upcoming",
      tasks: groupedTasks.upcoming,
    },
    {
      key: "previous",
      title: "Previous",
      tasks: groupedTasks.previous,
    },
  ];

  const renderTask = (task) => (
    <TaskCard
      key={task._id}
      task={task}
      onToggle={handleToggle}
      onEdit={handleEdit}
      onDelete={handleDelete}
      onStopRepeat={handleStopRepeat}
      updating={updatingIds.includes(task._id)}
    />
  );

  return (
    <DashboardLayout taskCount={tasks.length}>
      <section className="min-w-0 pb-24">
        <div className="mb-6 sm:mb-7">
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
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
                setRetryCount(
                  (previous) => previous + 1
                )
              }
              className="min-h-11 text-sm font-medium text-primary hover:underline"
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
          <div className="min-w-0 space-y-8">
            {taskSections.map((section) => {
              if (
                section.key !== "today" &&
                section.tasks.length === 0
              ) {
                return null;
              }

              return (
                <section
                  key={section.key}
                  aria-label={section.title}
                  className="min-w-0 space-y-3"
                >
                  {section.key !== "today" && (
                    <div className="flex items-center gap-3 border-b border-line pb-3">
                      <h2 className="text-base font-semibold text-heading sm:text-lg">
                        {section.title}
                      </h2>

                      <span className="rounded-full bg-surface px-2.5 py-1 text-xs text-muted">
                        {section.tasks.length}
                      </span>
                    </div>
                  )}

                  {section.tasks.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-line px-4 py-8 text-center">
                      <p className="text-sm text-muted">
                        No tasks scheduled for today.
                      </p>
                    </div>
                  ) : (
                    <div className="min-w-0 space-y-2">
                      {section.tasks.map(renderTask)}
                    </div>
                  )}
                </section>
              );
            })}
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
            {taskToDelete?.recurringTask?.isActive && (
              <>
                {" "}This only deletes the selected
                occurrence. Future repetitions will
                continue.
              </>
            )}
          </>
        }
        confirmLabel="Delete task"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
        loading={deleting}
      />

      <ConfirmDialog
        open={Boolean(taskToStop)}
        title="Stop repeating task?"
        description={
          <>
            Are you sure you want to stop repeating{" "}
            <span className="font-semibold text-heading">
              "{taskToStop?.title}"
            </span>
            ? No new occurrences will be generated.
            All existing tasks and their completion
            statuses will be preserved.
          </>
        }
        icon={Repeat1}
        confirmLabel="Stop repeating"
        loadingLabel="Stopping..."
        onConfirm={handleConfirmStop}
        onCancel={handleCancelStop}
        loading={stopping}
      />
    </DashboardLayout>
  );
}
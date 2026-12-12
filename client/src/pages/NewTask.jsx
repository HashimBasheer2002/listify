import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { SmilePlus } from "lucide-react";
import { toast } from "react-toastify";

import DashboardLayout from "../layouts/DashboardLayout";
import TaskForm from "../components/tasks/TaskForm";
import { taskService } from "../services/task.service";

export default function NewTask() {
  const navigate = useNavigate();

  const [submitting, setSubmitting] = useState(false);
  const [taskCount, setTaskCount] = useState(0);

  useEffect(() => {
    let active = true;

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
  }, []);

  const handleCreate = async (values) => {
    setSubmitting(true);

    try {
      await taskService.createTask(values);

      toast.success("Task created successfully");

      navigate("/dashboard", { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout taskCount={taskCount}>
      <div className="mb-6 flex items-center gap-3 sm:mb-8 sm:gap-4">
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
          New Task
        </h1>

        <SmilePlus size={25} className="shrink-0" />
      </div>

      <TaskForm
        mode="create"
        onSubmit={handleCreate}
        submitting={submitting}
      />
    </DashboardLayout>
  );
}
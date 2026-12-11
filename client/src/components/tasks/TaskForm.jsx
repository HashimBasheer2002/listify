
import { useState } from "react";
import { Check, LoaderCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

import InputField from "../common/InputField";
import FloatingActionButton from "../common/FloatingActionButton";
import ColorPicker from "./ColorPicker";
import StatusSelector from "./StatusSelector";

import { INITIAL_TASK_VALUES } from "../../constants/task.constants";
import { getApiError, getFieldErrors } from "../../utils/api-error";

export default function TaskForm({
  initialValues = INITIAL_TASK_VALUES,
  onSubmit,
  submitting = false,
}) {
  const [values, setValues] = useState({
    title: initialValues.title || "",
    description: initialValues.description || "",
    status: initialValues.status || "pending",
    color: initialValues.color || "#BBF7D0",
  });

  const [errors, setErrors] = useState({});

  const updateField = (name, value) => {
    setValues((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: undefined,
    }));
  };

  const validateForm = () => {
    const nextErrors = {};

    if (!values.title.trim()) {
      nextErrors.title = "Task title is required";
    } else if (values.title.trim().length > 150) {
      nextErrors.title = "Title must not exceed 150 characters";
    }

    if (values.description.length > 2000) {
      nextErrors.description =
        "Description must not exceed 2000 characters";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting || !validateForm()) return;

    try {
      await onSubmit({
        ...values,
        title: values.title.trim(),
        description: values.description.trim(),
      });
    } catch (error) {
      setErrors(getFieldErrors(error));

      toast.error(
        getApiError(error, "Unable to save task")
      );
    }
  };

  return (
    <form
      id="task-form"
      onSubmit={handleSubmit}
      noValidate
      className="space-y-8"
    >
      <div className="space-y-5">
        <InputField
          label="Task title"
          name="title"
          placeholder="Name your new task"
          value={values.title}
          onChange={(event) =>
            updateField("title", event.target.value)
          }
          error={errors.title}
          maxLength={150}
          className="bg-[#f7f8f9]"
          required
        />

        <div>
          <label
            htmlFor="task-description"
            className="sr-only"
          >
            Task description
          </label>

          <textarea
            id="task-description"
            name="description"
            placeholder="Describe your new task"
            value={values.description}
            onChange={(event) =>
              updateField(
                "description",
                event.target.value
              )
            }
            rows={2}
            maxLength={2000}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description
                ? "description-error"
                : undefined
            }
            className={`w-full resize-y border-b bg-[#f7f8f9] px-3 py-3 text-sm outline-none transition-colors ${
              errors.description
                ? "border-danger"
                : "border-[#bdbdbd] focus:border-primary"
            }`}
          />

          {errors.description && (
            <p
              id="description-error"
              className="mt-1 text-xs text-danger"
            >
              {errors.description}
            </p>
          )}
        </div>
      </div>

      <ColorPicker
        value={values.color}
        onChange={(color) =>
          updateField("color", color)
        }
      />

      <StatusSelector
        value={values.status}
        onChange={(status) =>
          updateField("status", status)
        }
      />

      {errors.color && (
        <p className="text-xs text-danger">
          {errors.color}
        </p>
      )}

      {errors.status && (
        <p className="text-xs text-danger">
          {errors.status}
        </p>
      )}

      <div className="flex justify-start">
        <Link
          to="/dashboard"
          className="text-sm text-muted hover:text-heading hover:underline"
        >
          Cancel
        </Link>
      </div>

      <FloatingActionButton
        icon={submitting ? LoaderCircle : Check}
        label={submitting ? "Saving task" : "Save task"}
        disabled={submitting}
        type="submit"
        form="task-form"
      />
    </form>
  );
}

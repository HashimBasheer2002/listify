import { useState } from "react";
import {
  Check,
  LoaderCircle,
  Repeat,
  CalendarClock,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

import InputField from "../common/InputField";
import FloatingActionButton from "../common/FloatingActionButton";
import ColorPicker from "./ColorPicker";
import StatusSelector from "./StatusSelector";
import RepeatSelector from "./RepeatSelector";
import ScheduledDateField from "./ScheduledDateField";

import { INITIAL_TASK_VALUES } from "../../constants/task.constants";
import {
  getApiError,
  getFieldErrors,
} from "../../utils/api-error";

import {
  createInitialRecurrence,
  validateRecurrence,
  buildRecurrencePayload,
  getRecurrenceSummary,
  formatScheduledDate,
  getLocalTimezone,
  getZonedDateTime,
  combineZonedDateTime,
} from "../../utils/recurrence";

function getTaskValues(task) {
  return {
    title: task.title || "",
    description: task.description || "",
    status: task.status || "pending",
    color: task.color || "#BBF7D0",
  };
}

function EditingScope({
  options,
  value,
  onChange,
  disabled,
}) {
  return (
    <fieldset
      disabled={disabled}
      className="space-y-3 rounded-md border border-line bg-surface p-4 sm:p-5"
    >
      <legend className="sr-only">
        Editing scope
      </legend>

      <h3 className="text-sm font-medium text-heading">
        What would you like to update?
      </h3>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {options.map((option) => {
          const selected = value === option.value;
          const Icon = option.icon;

          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(option.value)}
              className={`flex min-w-0 items-start gap-3 rounded-lg border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
                selected
                  ? "border-primary bg-avatar text-avatar-text"
                  : "border-line bg-elevated text-heading hover:bg-hover"
              }`}
            >
              <Icon
                size={18}
                className="mt-0.5 shrink-0"
                aria-hidden="true"
              />

              <div className="min-w-0">
                <p className="text-sm font-medium">
                  {option.label}
                </p>

                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {option.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export default function TaskForm({
  initialValues = INITIAL_TASK_VALUES,
  onSubmit,
  submitting = false,
  mode = "create",
}) {
  const isEditMode = mode === "edit";
  const existingRecurrence = initialValues.recurringTask;
  const isRecurring = Boolean(existingRecurrence);
  const isRepeatActive = Boolean(
    existingRecurrence?.isActive
  );

  const timezone =
    existingRecurrence?.timezone || getLocalTimezone();

  const [scope, setScope] = useState("single");

  const [values, setValues] = useState(() =>
    getTaskValues(initialValues)
  );

  const [recurrence, setRecurrence] = useState(() =>
    createInitialRecurrence(existingRecurrence)
  );

  const [schedule, setSchedule] = useState(() =>
    getZonedDateTime(initialValues.dueDate, timezone)
  );

  const [errors, setErrors] = useState({});

  const isSeriesMode =
    isEditMode && scope === "series";

  const isConvertMode =
    isEditMode && scope === "convert";

  const isRestartMode =
    isEditMode && scope === "restart";

  const isSingleMode =
    isEditMode && scope === "single";

  const showTaskFields =
    !isConvertMode && !isRestartMode;

  const showStatus =
    !isSeriesMode && showTaskFields;

  const showRepeatSelector =
    !isEditMode ||
    isSeriesMode ||
    isConvertMode ||
    isRestartMode;

  const scopeOptions = [
    {
      value: "single",
      label: "This task only",
      description: "Update this individual task",
      icon: CalendarClock,
    },
  ];

  if (isRecurring && isRepeatActive) {
    scopeOptions.push({
      value: "series",
      label: "Recurring series",
      description: "Update future repetitions",
      icon: Repeat,
    });
  }

  if (isRecurring && !isRepeatActive) {
    scopeOptions.push({
      value: "restart",
      label: "Restart repetition",
      description: "Reactivate the recurring schedule",
      icon: Repeat,
    });
  }

  if (
    !isRecurring &&
    initialValues.status !== "completed"
  ) {
    scopeOptions.push({
      value: "convert",
      label: "Enable repetition",
      description: "Make this task repeat automatically",
      icon: Repeat,
    });
  }

  const updateScope = (nextScope) => {
    if (nextScope === scope) return;

    setScope(nextScope);
    setErrors({});

    setValues(
      getTaskValues(
        nextScope === "series"
          ? existingRecurrence
          : initialValues
      )
    );

    if (nextScope === "convert") {
      const nextRecurrence = createInitialRecurrence();

      const existingSchedule = getZonedDateTime(
        initialValues.dueDate,
        nextRecurrence.timezone
      );

      setRecurrence({
        ...nextRecurrence,
        frequency: "daily",
        startDate:
          existingSchedule.date ||
          nextRecurrence.startDate,
        startTime:
          existingSchedule.time ||
          nextRecurrence.startTime,
      });
    } else {
      setRecurrence(
        createInitialRecurrence(existingRecurrence)
      );
    }

    setSchedule(
      getZonedDateTime(
        initialValues.dueDate,
        timezone
      )
    );
  };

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

  const updateRecurrence = (nextRecurrence) => {
    setRecurrence(nextRecurrence);

    setErrors((previous) =>
      Object.fromEntries(
        Object.entries(previous).filter(
          ([key]) =>
            key !== "recurrence" &&
            !key.startsWith("recurrence.")
        )
      )
    );
  };

  const updateSchedule = (nextSchedule) => {
    setSchedule(nextSchedule);

    setErrors((previous) =>
      Object.fromEntries(
        Object.entries(previous).filter(
          ([key]) =>
            key !== "dueDate" &&
            !key.startsWith("schedule.")
        )
      )
    );
  };

  const validateForm = () => {
    const nextErrors = {};

    if (showTaskFields) {
      if (!values.title.trim()) {
        nextErrors.title =
          "Task title is required";
      } else if (
        values.title.trim().length > 150
      ) {
        nextErrors.title =
          "Title must not exceed 150 characters";
      }

      if (values.description.length > 2000) {
        nextErrors.description =
          "Description must not exceed 2000 characters";
      }
    }

    if (showRepeatSelector) {
      if (
        isEditMode &&
        recurrence.frequency === "none"
      ) {
        nextErrors["recurrence.frequency"] =
          "Select a repeat frequency";
      } else {
        Object.assign(
          nextErrors,
          validateRecurrence(recurrence)
        );
      }
    }

    if (isSingleMode) {
      if (schedule.date || schedule.time) {
        if (!schedule.date) {
          nextErrors["schedule.date"] =
            "Select a scheduled date";
        }

        if (!schedule.time) {
          nextErrors["schedule.time"] =
            "Select a scheduled time";
        }

        if (
          schedule.date &&
          schedule.time &&
          !combineZonedDateTime(
            schedule.date,
            schedule.time,
            timezone
          )
        ) {
          nextErrors["schedule.date"] =
            "Select a valid date and time";
        }
      }
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting || !validateForm()) return;

    try {
      const taskValues = {
        title: values.title.trim(),
        description: values.description.trim(),
        color: values.color,
        status: values.status,
      };

      if (!isEditMode) {
        await onSubmit({
          ...taskValues,
          recurrence:
            buildRecurrencePayload(recurrence),
        });

        return;
      }

      if (isSeriesMode) {
        await onSubmit(
          {
            title: taskValues.title,
            description: taskValues.description,
            color: taskValues.color,
            recurrence:
              buildRecurrencePayload(recurrence),
          },
          "series"
        );

        return;
      }

      if (isConvertMode) {
        await onSubmit(
          {
            recurrence:
              buildRecurrencePayload(recurrence),
          },
          "convert"
        );

        return;
      }

      if (isRestartMode) {
        const original =
          createInitialRecurrence(
            existingRecurrence
          );

        const hasScheduleChanges =
          JSON.stringify(original) !==
          JSON.stringify(recurrence);

        await onSubmit(
          hasScheduleChanges
            ? {
                recurrence:
                  buildRecurrencePayload(
                    recurrence
                  ),
              }
            : {},
          "restart"
        );

        return;
      }

      const originalSchedule = getZonedDateTime(
        initialValues.dueDate,
        timezone
      );

      const hasScheduleChanges =
        originalSchedule.date !== schedule.date ||
        originalSchedule.time !== schedule.time;

      const payload = {
        ...taskValues,
      };

      if (hasScheduleChanges) {
        payload.dueDate =
          schedule.date && schedule.time
            ? combineZonedDateTime(
                schedule.date,
                schedule.time,
                timezone
              )
            : null;
      }

      await onSubmit(payload, "single");
    } catch (error) {
      setErrors(getFieldErrors(error));

      toast.error(
        getApiError(error, "Unable to save task")
      );
    }
  };

  const submitLabel = submitting
    ? "Saving task"
    : isConvertMode
      ? "Enable repetition"
      : isRestartMode
        ? "Restart repetition"
        : isSeriesMode
          ? "Save recurring series"
          : "Save task";

  return (
    <form
      id="task-form"
      onSubmit={handleSubmit}
      noValidate
      className="min-w-0 space-y-6 pb-24 text-heading sm:space-y-8"
    >
      {isEditMode && scopeOptions.length > 1 && (
        <EditingScope
          options={scopeOptions}
          value={scope}
          onChange={updateScope}
          disabled={submitting}
        />
      )}

      {isEditMode && isRecurring && (
        <section className="min-w-0 space-y-4 rounded-md border border-line bg-surface p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-avatar text-avatar-text">
              <Repeat
                size={20}
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-medium text-heading">
                Recurring task
              </h3>

              <p className="mt-0.5 text-xs text-muted">
                {getRecurrenceSummary(
                  existingRecurrence
                )}
              </p>
            </div>

            <span
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
                isRepeatActive
                  ? "bg-green-500/10 text-success"
                  : "bg-hover text-muted"
              }`}
            >
              {isRepeatActive
                ? "Active"
                : "Inactive"}
            </span>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
            {initialValues.dueDate && (
              <div className="min-w-0 rounded-lg border border-line bg-elevated p-3">
                <p className="text-xs text-muted">
                  Scheduled occurrence
                </p>

                <p className="mt-2 break-words text-sm text-heading">
                  {formatScheduledDate(
                    initialValues.dueDate,
                    timezone
                  )}
                </p>
              </div>
            )}

            {isRepeatActive &&
              existingRecurrence.nextRunAt && (
                <div className="min-w-0 rounded-lg border border-line bg-elevated p-3">
                  <p className="text-xs text-muted">
                    Next scheduled occurrence
                  </p>

                  <p className="mt-2 break-words text-sm text-heading">
                    {formatScheduledDate(
                      existingRecurrence.nextRunAt,
                      timezone
                    )}
                  </p>
                </div>
              )}

            {existingRecurrence.endDate && (
              <div className="min-w-0 rounded-lg border border-line bg-elevated p-3">
                <p className="text-xs text-muted">
                  Repetition ends
                </p>

                <p className="mt-2 break-words text-sm text-heading">
                  {formatScheduledDate(
                    existingRecurrence.endDate,
                    timezone
                  )}
                </p>
              </div>
            )}
          </div>

          <p className="break-words text-xs text-muted">
            Timezone: {timezone}
          </p>

          <p className="rounded-lg bg-avatar p-3 text-xs leading-relaxed text-avatar-text">
            {isSeriesMode
              ? "Changes apply to the recurring schedule. Future pending occurrences may be replaced, including their individual customizations."
              : isRestartMode
                ? "Repetition will resume from the next valid scheduled occurrence. Missed occurrences during the inactive period will not be recreated."
                : "Changes apply only to this task occurrence and will not affect the recurring schedule."}
          </p>
        </section>
      )}

      {showTaskFields ? (
        <>
          <div className="space-y-5">
            <InputField
              label={
                isSeriesMode
                  ? "Series title"
                  : "Task title"
              }
              name="title"
              placeholder="Name your task"
              value={values.title}
              onChange={(event) =>
                updateField(
                  "title",
                  event.target.value
                )
              }
              error={errors.title}
              maxLength={150}
              className="bg-surface"
              disabled={submitting}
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
                placeholder="Describe your task"
                value={values.description}
                onChange={(event) =>
                  updateField(
                    "description",
                    event.target.value
                  )
                }
                rows={2}
                maxLength={2000}
                disabled={submitting}
                aria-invalid={Boolean(
                  errors.description
                )}
                aria-describedby={
                  errors.description
                    ? "description-error"
                    : undefined
                }
                className={`w-full min-w-0 resize-y border-b bg-surface px-3 py-3 text-sm text-heading outline-none transition-colors placeholder:text-muted ${
                  errors.description
                    ? "border-danger"
                    : "border-[#bdbdbd] focus:border-primary dark:border-line dark:focus:border-primary"
                }`}
              />

              {errors.description && (
                <p
                  id="description-error"
                  role="alert"
                  className="mt-1 text-xs text-danger"
                >
                  {errors.description}
                </p>
              )}
            </div>
          </div>

          <fieldset
            disabled={submitting}
            className="min-w-0 space-y-6"
          >
            <ColorPicker
              value={values.color}
              onChange={(color) =>
                updateField("color", color)
              }
            />

            {showStatus && (
              <StatusSelector
                value={values.status}
                onChange={(status) =>
                  updateField("status", status)
                }
              />
            )}
          </fieldset>
        </>
      ) : (
        <section className="space-y-3 rounded-md border border-line bg-surface p-4 sm:p-5">
          <p className="text-xs text-muted">
            {isRestartMode
              ? "Recurring series"
              : "Selected task"}
          </p>

          <h3 className="break-words text-sm font-semibold text-heading">
            {isRestartMode
              ? existingRecurrence.title
              : initialValues.title}
          </h3>

          {(isRestartMode
            ? existingRecurrence.description
            : initialValues.description) && (
            <p className="break-words text-sm text-muted">
              {isRestartMode
                ? existingRecurrence.description
                : initialValues.description}
            </p>
          )}

          <p className="rounded-lg bg-avatar p-3 text-xs leading-relaxed text-avatar-text">
            {isConvertMode
              ? "The existing task will be converted into a recurring task. Its details and status will be preserved, and its scheduled date will follow the repeat configuration."
              : "The existing series details will be preserved. Configure when repetition should resume."}
          </p>
        </section>
      )}

      {isSingleMode && (
        <ScheduledDateField
          value={schedule}
          onChange={updateSchedule}
          errors={errors}
          disabled={submitting}
          timezone={timezone}
        />
      )}

      {showRepeatSelector && (
        <RepeatSelector
          value={recurrence}
          onChange={updateRecurrence}
          errors={errors}
          disabled={submitting}
          allowNone={!isEditMode}
        />
      )}

      {errors.color && (
        <p role="alert" className="text-xs text-danger">
          {errors.color}
        </p>
      )}

      {errors.status && (
        <p role="alert" className="text-xs text-danger">
          {errors.status}
        </p>
      )}

      <div className="flex justify-start">
        <Link
          to="/dashboard"
          className="inline-flex min-h-11 items-center text-sm text-muted hover:text-heading hover:underline"
        >
          Cancel
        </Link>
      </div>

      <FloatingActionButton
        icon={submitting ? LoaderCircle : Check}
        label={submitLabel}
        disabled={submitting}
        type="submit"
        form="task-form"
      />
    </form>
  );
}
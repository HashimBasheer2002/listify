import { useId } from "react";
import { CalendarClock, X } from "lucide-react";
import { getLocalTimezone } from "../../utils/recurrence";

const fieldClass =
  "min-h-11 w-full min-w-0 rounded-md border border-line bg-input px-3 py-2.5 text-sm text-heading outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-60";

export default function ScheduledDateField({
  value,
  onChange,
  errors = {},
  disabled = false,
  timezone = getLocalTimezone(),
}) {
  const id = useId();

  const updateField = (name, nextValue) => {
    onChange({
      ...value,
      [name]: nextValue,
    });
  };

  const clearSchedule = () => {
    onChange({
      date: "",
      time: "",
    });
  };

  const hasSchedule = Boolean(value.date || value.time);

  return (
    <fieldset
      disabled={disabled}
      className="min-w-0 space-y-5 rounded-md border border-black/5 bg-surface p-4 text-heading shadow-[0_2px_3px_rgba(0,0,0,0.15)] transition-colors duration-200 sm:p-5 dark:border-line"
    >
      <legend className="sr-only">
        Task schedule
      </legend>

      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-avatar text-avatar-text">
          <CalendarClock
            size={20}
            aria-hidden="true"
          />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-medium text-heading">
            Schedule
          </h3>

          <p className="mt-0.5 text-xs text-muted">
            Choose a date and time for this task
          </p>
        </div>

        {hasSchedule && (
          <button
            type="button"
            onClick={clearSchedule}
            aria-label="Clear task schedule"
            className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-md px-2 text-xs text-muted transition-colors hover:bg-hover hover:text-heading focus-visible:outline-2 focus-visible:outline-primary"
          >
            <X size={15} aria-hidden="true" />
            Clear
          </button>
        )}
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <label
            htmlFor={`${id}-date`}
            className="block text-sm font-medium text-heading"
          >
            Scheduled date
          </label>

          <input
            id={`${id}-date`}
            type="date"
            value={value.date}
            onChange={(event) =>
              updateField("date", event.target.value)
            }
            aria-invalid={Boolean(
              errors["schedule.date"]
            )}
            aria-describedby={
              errors["schedule.date"]
                ? `${id}-date-error`
                : undefined
            }
            className={`${fieldClass} ${
              errors["schedule.date"]
                ? "border-danger"
                : ""
            }`}
          />

          {errors["schedule.date"] && (
            <p
              id={`${id}-date-error`}
              role="alert"
              className="text-xs text-danger"
            >
              {errors["schedule.date"]}
            </p>
          )}
        </div>

        <div className="min-w-0 space-y-2">
          <label
            htmlFor={`${id}-time`}
            className="block text-sm font-medium text-heading"
          >
            Scheduled time
          </label>

          <input
            id={`${id}-time`}
            type="time"
            value={value.time}
            onChange={(event) =>
              updateField("time", event.target.value)
            }
            aria-invalid={Boolean(
              errors["schedule.time"]
            )}
            aria-describedby={
              errors["schedule.time"]
                ? `${id}-time-error`
                : undefined
            }
            className={`${fieldClass} ${
              errors["schedule.time"]
                ? "border-danger"
                : ""
            }`}
          />

          {errors["schedule.time"] && (
            <p
              id={`${id}-time-error`}
              role="alert"
              className="text-xs text-danger"
            >
              {errors["schedule.time"]}
            </p>
          )}
        </div>
      </div>

      {errors.dueDate && (
        <p role="alert" className="text-xs text-danger">
          {errors.dueDate}
        </p>
      )}

      {hasSchedule ? (
        <div className="rounded-lg bg-avatar p-3">
          <p className="break-words text-xs text-avatar-text">
            Timezone: {timezone}
          </p>
        </div>
      ) : (
        <p className="text-xs text-muted">
          No schedule selected. This task will appear
          under Today.
        </p>
      )}
    </fieldset>
  );
}
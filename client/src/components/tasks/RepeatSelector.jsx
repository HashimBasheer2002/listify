import { useId } from "react";
import { Repeat, CalendarClock } from "lucide-react";

import {
  RECURRENCE_FREQUENCIES,
  RECURRENCE_WEEKDAYS,
  RECURRENCE_UNITS,
  RECURRENCE_LIMITS,
} from "../../constants/task.constants";

import {
  getRecurrenceSummary,
  getLocalTimezone,
} from "../../utils/recurrence";

const fieldClass =
  "min-h-11 w-full min-w-0 rounded-md border border-line bg-input px-3 py-2.5 text-sm text-heading outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-60";

function FieldError({ message }) {
  if (!message) return null;

  return (
    <p role="alert" className="mt-1.5 text-xs text-danger">
      {message}
    </p>
  );
}

export default function RepeatSelector({
  value,
  onChange,
  errors = {},
  disabled = false,
  allowNone = true,
}) {
  const id = useId();

  const isRecurring = value.frequency !== "none";
  const isWeekly = value.frequency === "weekly";

  const units = RECURRENCE_UNITS[value.frequency];

  const frequencies = RECURRENCE_FREQUENCIES.filter(
    (frequency) =>
      allowNone || frequency.value !== "none"
  );

  const updateField = (name, nextValue) => {
    onChange({
      ...value,
      [name]: nextValue,
    });
  };

  const toggleWeekday = (day) => {
    const weekdays = value.weekdays.includes(day)
      ? value.weekdays.filter((item) => item !== day)
      : [...value.weekdays, day];

    updateField(
      "weekdays",
      weekdays.sort((a, b) => a - b)
    );
  };

  const getFieldClass = (name) =>
    `${fieldClass} ${
      errors[`recurrence.${name}`]
        ? "border-danger"
        : ""
    }`;

  return (
    <fieldset
      disabled={disabled}
      className="min-w-0 space-y-5 rounded-md border border-black/5 bg-surface p-4 text-heading shadow-[0_2px_3px_rgba(0,0,0,0.15)] transition-colors duration-200 sm:p-5 dark:border-line"
    >
      <legend className="sr-only">
        Task repetition
      </legend>

      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-avatar text-avatar-text">
          <Repeat size={20} aria-hidden="true" />
        </div>

        <div className="min-w-0">
          <h3 className="text-sm font-medium text-heading">
            Repeat
          </h3>

          <p className="mt-0.5 text-xs text-muted">
            Set a cycle for your task
          </p>
        </div>
      </div>

      <div
        role="group"
        aria-label="Repeat frequency"
        className={`grid gap-1 rounded-xl bg-[#eeeeee] p-1 sm:rounded-full dark:bg-canvas ${
          allowNone
            ? "grid-cols-2 sm:grid-cols-4"
            : "grid-cols-3"
        }`}
      >
        {frequencies.map((frequency) => {
          const selected =
            value.frequency === frequency.value;

          return (
            <button
              key={frequency.value}
              type="button"
              aria-pressed={selected}
              onClick={() =>
                updateField(
                  "frequency",
                  frequency.value
                )
              }
              className={`min-h-11 min-w-0 rounded-lg px-2 py-2.5 text-xs transition-all focus-visible:outline-2 focus-visible:outline-primary sm:rounded-full ${
                selected
                  ? "bg-white font-medium text-heading shadow-sm dark:bg-hover"
                  : "text-muted hover:text-heading"
              }`}
            >
              {frequency.label}
            </button>
          );
        })}
      </div>

      <FieldError
        message={errors["recurrence.frequency"]}
      />

      {isRecurring && (
        <div className="min-w-0 space-y-5">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor={`${id}-interval`}
                className="text-sm text-heading"
              >
                Repeat every
              </label>

              <input
                id={`${id}-interval`}
                type="number"
                inputMode="numeric"
                min={RECURRENCE_LIMITS.MIN_INTERVAL}
                max={RECURRENCE_LIMITS.MAX_INTERVAL}
                step={1}
                value={value.interval}
                onChange={(event) =>
                  updateField(
                    "interval",
                    event.target.value
                  )
                }
                aria-invalid={Boolean(
                  errors["recurrence.interval"]
                )}
                aria-describedby={
                  errors["recurrence.interval"]
                    ? `${id}-interval-error`
                    : undefined
                }
                className={`${getFieldClass(
                  "interval"
                )} max-w-24`}
              />

              <span className="text-sm text-muted">
                {Number(value.interval) === 1
                  ? units?.singular
                  : units?.plural}
              </span>
            </div>

            <div id={`${id}-interval-error`}>
              <FieldError
                message={
                  errors["recurrence.interval"]
                }
              />
            </div>
          </div>

          {isWeekly && (
            <div className="space-y-2.5">
              <p
                id={`${id}-weekdays-label`}
                className="text-sm font-medium text-heading"
              >
                Repeat on
              </p>

              <div
                role="group"
                aria-labelledby={`${id}-weekdays-label`}
                aria-describedby={
                  errors["recurrence.weekdays"]
                    ? `${id}-weekdays-error`
                    : undefined
                }
                className="flex flex-wrap gap-2"
              >
                {RECURRENCE_WEEKDAYS.map((day) => {
                  const selected =
                    value.weekdays.includes(day.value);

                  return (
                    <button
                      key={day.value}
                      type="button"
                      aria-label={day.fullLabel}
                      aria-pressed={selected}
                      onClick={() =>
                        toggleWeekday(day.value)
                      }
                      className={`flex h-11 min-w-11 items-center justify-center rounded-lg px-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 ${
                        selected
                          ? "bg-primary text-white dark:text-[#111318]"
                          : "border border-line bg-elevated text-muted hover:bg-hover hover:text-heading"
                      }`}
                    >
                      {day.label}
                    </button>
                  );
                })}
              </div>

              <div id={`${id}-weekdays-error`}>
                <FieldError
                  message={
                    errors["recurrence.weekdays"]
                  }
                />
              </div>
            </div>
          )}

          <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="min-w-0 space-y-2">
              <label
                htmlFor={`${id}-start-date`}
                className="block text-sm font-medium text-heading"
              >
                Start date
              </label>

              <input
                id={`${id}-start-date`}
                type="date"
                value={value.startDate}
                onChange={(event) =>
                  updateField(
                    "startDate",
                    event.target.value
                  )
                }
                aria-invalid={Boolean(
                  errors["recurrence.startDate"]
                )}
                aria-describedby={
                  errors["recurrence.startDate"]
                    ? `${id}-start-date-error`
                    : undefined
                }
                className={getFieldClass("startDate")}
              />

              <div id={`${id}-start-date-error`}>
                <FieldError
                  message={
                    errors["recurrence.startDate"]
                  }
                />
              </div>
            </div>

            <div className="min-w-0 space-y-2">
              <label
                htmlFor={`${id}-start-time`}
                className="block text-sm font-medium text-heading"
              >
                Scheduled time
              </label>

              <input
                id={`${id}-start-time`}
                type="time"
                value={value.startTime}
                onChange={(event) =>
                  updateField(
                    "startTime",
                    event.target.value
                  )
                }
                aria-invalid={Boolean(
                  errors["recurrence.startTime"]
                )}
                aria-describedby={
                  errors["recurrence.startTime"]
                    ? `${id}-start-time-error`
                    : undefined
                }
                className={getFieldClass("startTime")}
              />

              <div id={`${id}-start-time-error`}>
                <FieldError
                  message={
                    errors["recurrence.startTime"]
                  }
                />
              </div>
            </div>
          </div>

          <div className="min-w-0 space-y-2">
            <label
              htmlFor={`${id}-end-date`}
              className="block text-sm font-medium text-heading"
            >
              End date{" "}
              <span className="font-normal text-muted">
                (Optional)
              </span>
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <input
                id={`${id}-end-date`}
                type="date"
                min={value.startDate || undefined}
                value={value.endDate}
                onChange={(event) =>
                  updateField(
                    "endDate",
                    event.target.value
                  )
                }
                aria-invalid={Boolean(
                  errors["recurrence.endDate"]
                )}
                aria-describedby={`${id}-end-date-help ${
                  errors["recurrence.endDate"]
                    ? `${id}-end-date-error`
                    : ""
                }`}
                className={`${getFieldClass(
                  "endDate"
                )} sm:max-w-xs`}
              />

              {value.endDate && (
                <button
                  type="button"
                  onClick={() =>
                    updateField("endDate", "")
                  }
                  className="min-h-11 rounded-md px-3 text-xs text-muted transition-colors hover:bg-hover hover:text-heading focus-visible:outline-2 focus-visible:outline-primary"
                >
                  Clear
                </button>
              )}
            </div>

            <p
              id={`${id}-end-date-help`}
              className="text-xs text-muted"
            >
              Leave empty to repeat indefinitely.
            </p>

            <div id={`${id}-end-date-error`}>
              <FieldError
                message={errors["recurrence.endDate"]}
              />
            </div>
          </div>

          <div
            aria-live="polite"
            className="flex items-start gap-3 rounded-lg bg-avatar p-3 text-avatar-text"
          >
            <CalendarClock
              size={18}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />

            <div className="min-w-0 space-y-1">
              <p className="break-words text-xs font-medium sm:text-sm">
                {getRecurrenceSummary(value)}
              </p>

              {value.startTime && (
                <p className="text-xs">
                  Scheduled at {value.startTime}
                </p>
              )}

              <p className="break-words text-xs">
                Timezone: {value.timezone || getLocalTimezone()}
              </p>
            </div>
          </div>
        </div>
      )}

      {!isRecurring && (
        <p className="text-xs text-muted">
          This task will not repeat.
        </p>
      )}

      <FieldError message={errors.recurrence} />

      <FieldError
        message={errors["recurrence.timezone"]}
      />
    </fieldset>
  );
}
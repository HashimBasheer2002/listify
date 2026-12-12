import { useState } from "react";
import {
  Check,
  MoreVertical,
  Pencil,
  Trash2,
  Repeat,
  Repeat1,
  CalendarClock,
} from "lucide-react";

import { useTheme } from "../../hooks/useTheme";

import {
  getRecurrenceSummary,
  formatScheduledDate,
} from "../../utils/recurrence";

export default function TaskCard({
  task,
  onToggle,
  onEdit,
  onDelete,
  onStopRepeat,
  updating = false,
}) {
  const { isDark } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  const completed = task.status === "completed";
  const recurrence = task.recurringTask;
  const isRecurring = Boolean(recurrence);
  const isRepeatActive = Boolean(recurrence?.isActive);

  const color = /^#[0-9a-f]{6}$/i.test(task.color)
    ? task.color
    : "#DBEAFE";

  const backgroundColor = `${color}${isDark ? "26" : "40"}`;

  return (
    <article
      style={{ backgroundColor }}
      className={`relative flex min-h-12 min-w-0 items-start gap-1 rounded-[4px] px-2 py-2.5 transition-colors duration-200 sm:gap-2 sm:px-3 ${
        menuOpen ? "z-30" : ""
      }`}
    >
      <button
        type="button"
        role="checkbox"
        aria-checked={completed}
        aria-label={`Mark ${task.title} as ${
          completed ? "pending" : "completed"
        }`}
        disabled={updating}
        onClick={() => onToggle(task)}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50"
      >
        <span
          className={`flex h-[18px] w-[18px] items-center justify-center rounded-[3px] border transition-colors ${
            completed
              ? "border-green-600 bg-green-600 text-white dark:border-green-500 dark:bg-green-600"
              : "border-gray-500 bg-white/30 dark:border-slate-400 dark:bg-white/5"
          }`}
        >
          {completed && (
            <Check size={13} strokeWidth={3} />
          )}
        </span>
      </button>

      <div className="min-w-0 flex-1 py-2.5">
        <h3
          className={`break-words text-sm ${
            completed
              ? "text-muted line-through"
              : "text-heading"
          }`}
        >
          {task.title}
        </h3>

        {task.description && (
          <p className="mt-1 truncate text-[11px] text-gray-600 dark:text-slate-300">
            {task.description}
          </p>
        )}

        {(isRecurring || task.dueDate) && (
          <div className="mt-3 flex min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4">
            {isRecurring && (
              <div
                className={`flex min-w-0 items-start gap-1.5 text-[11px] ${
                  isRepeatActive
                    ? "text-avatar-text"
                    : "text-muted"
                }`}
              >
                <Repeat
                  size={14}
                  className="mt-px shrink-0"
                  aria-hidden="true"
                />

                <span className="break-words">
                  {isRepeatActive
                    ? getRecurrenceSummary(recurrence)
                    : "Repetition inactive"}
                </span>
              </div>
            )}

            {task.dueDate && (
              <div className="flex min-w-0 items-start gap-1.5 text-[11px] text-muted">
                <CalendarClock
                  size={14}
                  className="mt-px shrink-0"
                  aria-hidden="true"
                />

                <span className="break-words">
                  {formatScheduledDate(
                    task.dueDate,
                    recurrence?.timezone
                  )}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="relative shrink-0">
        <button
          type="button"
          disabled={updating}
          onClick={() =>
            setMenuOpen((previous) => !previous)
          }
          aria-label={`Options for ${task.title}`}
          aria-expanded={menuOpen}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setMenuOpen(false);
            }
          }}
          className="flex h-11 w-11 items-center justify-center rounded-md text-icon transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50 dark:hover:bg-white/10"
        >
          <MoreVertical size={17} />
        </button>

        {menuOpen && (
          <>
            <button
              type="button"
              tabIndex={-1}
              aria-label="Close task options"
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 z-20 cursor-default"
            />

            <div
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setMenuOpen(false);
                }
              }}
              className="absolute right-0 top-12 z-30 w-44 max-w-[calc(100vw-32px)] rounded-lg border border-line bg-elevated p-1.5 text-heading shadow-lg"
            >
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onEdit(task);
                }}
                className="flex min-h-11 w-full items-center gap-2 rounded-md px-3 py-2 text-left text-xs hover:bg-hover"
              >
                <Pencil size={14} className="shrink-0" />
                Edit
              </button>

              {isRepeatActive && onStopRepeat && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onStopRepeat(task);
                  }}
                  className="flex min-h-11 w-full items-center gap-2 rounded-md px-3 py-2 text-left text-xs hover:bg-hover"
                >
                  <Repeat1
                    size={14}
                    className="shrink-0"
                  />
                  Stop repeating
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onDelete(task);
                }}
                className="flex min-h-11 w-full items-center gap-2 rounded-md px-3 py-2 text-left text-xs text-danger hover:bg-danger-surface"
              >
                <Trash2 size={14} className="shrink-0" />
                Delete
              </button>
            </div>
          </>
        )}
      </div>
    </article>
  );
}
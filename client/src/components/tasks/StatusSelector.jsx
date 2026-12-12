import { TASK_STATUSES } from "../../constants/task.constants";

export default function StatusSelector({ value, onChange }) {
  return (
    <fieldset className="rounded-md border border-black/5 bg-surface p-5 shadow-[0_2px_3px_rgba(0,0,0,0.15)] transition-colors duration-200 dark:border-line">
      <div className="mb-5">
        <h2 className="text-sm font-semibold text-heading">
          Status
        </h2>

        <p className="mt-2 text-xs text-muted">
          Set the current status of your task
        </p>
      </div>

      <div
        role="group"
        aria-label="Task status"
        className="flex w-full max-w-[480px] flex-wrap gap-1 rounded-full bg-[#eeeeee] p-1 dark:bg-canvas"
      >
        {TASK_STATUSES.map((status) => (
          <button
            key={status.value}
            type="button"
            aria-pressed={value === status.value}
            onClick={() => onChange(status.value)}
            className={`min-w-[90px] flex-1 rounded-full px-4 py-2.5 text-xs transition-all focus-visible:outline-2 focus-visible:outline-primary ${
              value === status.value
                ? "bg-white font-medium text-heading shadow-sm dark:bg-hover"
                : "text-muted hover:text-heading"
            }`}
          >
            {status.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
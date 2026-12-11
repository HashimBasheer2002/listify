
import { useState } from "react";
import {
  Check,
  MoreVertical,
  Pencil,
  Trash2,
} from "lucide-react";

export default function TaskCard({
  task,
  onToggle,
  onEdit,
  onDelete,
  updating = false,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const completed = task.status === "completed";

  const color = /^#[0-9a-f]{6}$/i.test(task.color)
    ? task.color
    : "#DBEAFE";

  return (
    <article
      style={{ backgroundColor: `${color}40` }}
      className="relative flex min-h-12 items-center gap-3 rounded-[4px] px-3 py-2.5"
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
        className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[3px] border transition-colors ${
          completed
            ? "border-green-600 bg-green-600 text-white"
            : "border-gray-500 bg-white/30"
        } disabled:opacity-50`}
      >
        {completed && <Check size={13} strokeWidth={3} />}
      </button>

      <div className="min-w-0 flex-1">
        <h3
          className={`break-words text-sm ${
            completed
              ? "text-gray-500 line-through"
              : "text-heading"
          }`}
        >
          {task.title}
        </h3>

        {task.description && (
          <p className="mt-1 truncate text-[11px] text-gray-600">
            {task.description}
          </p>
        )}
      </div>

      <div className="relative shrink-0">
        <button
          type="button"
          onClick={() =>
            setMenuOpen((previous) => !previous)
          }
          aria-label={`Options for ${task.title}`}
          aria-expanded={menuOpen}
          className="rounded p-1 text-gray-600 hover:bg-black/5"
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

            <div className="absolute right-0 top-8 z-30 w-36 rounded-lg border border-line bg-white p-1.5 shadow-lg">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onEdit(task);
                }}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs hover:bg-slate-100"
              >
                <Pencil size={14} />
                Edit
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onDelete(task);
                }}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs text-danger hover:bg-red-50"
              >
                <Trash2 size={14} />
                Delete
              </button>
            </div>
          </>
        )}
      </div>
    </article>
  );
}

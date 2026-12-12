import { useEffect, useId, useRef } from "react";
import { Trash2, X, LoaderCircle } from "lucide-react";

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Delete",
  loadingLabel = "Deleting...",
  icon: DialogIcon = Trash2,
  onConfirm,
  onCancel,
  loading = false,
}) {
  const dialogRef = useRef(null);
  const id = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      onCancel={(event) => {
        event.preventDefault();

        if (!loading) onCancel();
      }}
      onClick={(event) => {
        if (
          event.target === event.currentTarget &&
          !loading
        ) {
          onCancel();
        }
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-32px)] max-w-[420px] overflow-y-auto rounded-2xl border-0 bg-transparent p-0 outline-none backdrop:bg-black/25 backdrop:backdrop-blur-[2px] dark:backdrop:bg-black/60"
    >
      <div className="rounded-2xl bg-elevated p-5 text-heading shadow-[0_12px_50px_rgba(0,0,0,0.15)] dark:ring-1 dark:ring-line sm:p-7">
        <div className="mb-5 flex items-start justify-between">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-danger-surface text-danger">
            <DialogIcon
              size={23}
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            aria-label="Close dialog"
            className="flex h-11 w-11 items-center justify-center rounded-full text-muted transition-colors hover:bg-hover hover:text-heading disabled:opacity-50"
          >
            <X size={19} />
          </button>
        </div>

        <h2
          id={`${id}-title`}
          className="text-lg font-semibold text-heading"
        >
          {title}
        </h2>

        <p
          id={`${id}-description`}
          className="mt-3 break-words text-sm leading-relaxed text-muted"
        >
          {description}
        </p>

        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
          <button
            type="button"
            autoFocus
            onClick={onCancel}
            disabled={loading}
            className="min-h-11 flex-1 rounded-lg bg-[#f3f4f6] px-4 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200 disabled:opacity-50 dark:bg-surface dark:text-heading dark:hover:bg-hover"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#dc2626] px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading && (
              <LoaderCircle
                size={16}
                className="shrink-0 animate-spin"
              />
            )}

            {loading ? loadingLabel : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
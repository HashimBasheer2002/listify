
import { useEffect, useRef } from "react";
import { Trash2, X, LoaderCircle } from "lucide-react";

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Delete",
  onConfirm,
  onCancel,
  loading = false,
}) {
  const dialogRef = useRef(null);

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
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-description"
      onCancel={(event) => {
        event.preventDefault();

        if (!loading) onCancel();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !loading) {
          onCancel();
        }
      }}
      className="fixed inset-0 m-auto w-[calc(100%-32px)] max-w-[420px] overflow-visible rounded-2xl border-0 bg-transparent p-0 outline-none backdrop:bg-black/25 backdrop:backdrop-blur-[2px]"
    >
      <div className="rounded-2xl bg-white p-6 shadow-[0_12px_50px_rgba(0,0,0,0.15)] sm:p-7">
        <div className="mb-5 flex items-start justify-between">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <Trash2 size={23} strokeWidth={1.8} />
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            aria-label="Close dialog"
            className="rounded-full p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
          >
            <X size={19} />
          </button>
        </div>

        <h2
          id="confirm-dialog-title"
          className="text-lg font-semibold text-heading"
        >
          {title}
        </h2>

        <p
          id="confirm-dialog-description"
          className="mt-3 break-words text-sm leading-relaxed text-muted"
        >
          {description}
        </p>

        <div className="mt-7 flex gap-3">
          <button
            type="button"
            autoFocus
            onClick={onCancel}
            disabled={loading}
            className="flex-1 rounded-lg bg-[#f3f4f6] px-4 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#dc2626] px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading && (
              <LoaderCircle
                size={16}
                className="animate-spin"
              />
            )}

            {loading ? "Deleting..." : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}

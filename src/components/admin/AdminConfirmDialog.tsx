"use client";

import { Loader2 } from "lucide-react";

type AdminConfirmDialogProps = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  /** Red confirm button for destructive/permanent actions. */
  destructive?: boolean;
  /** When true, an optional admin-note textarea is shown. */
  showNote?: boolean;
  note: string;
  onNoteChange: (value: string) => void;
  processing: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Modal confirmation (with optional admin note) for admin actions. */
export default function AdminConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  destructive = false,
  showNote = false,
  note,
  onNoteChange,
  processing,
  onConfirm,
  onCancel,
}: AdminConfirmDialogProps) {
  if (!open) return null;

  const confirmClass = destructive
    ? "bg-red-600 hover:bg-red-700"
    : "bg-emerald-700 hover:bg-emerald-800";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Close dialog"
        onClick={processing ? undefined : onCancel}
        className="absolute inset-0 bg-black/40"
      />
      <div className="relative w-full max-w-md rounded-2xl bg-white dark:bg-gray-900 p-6 shadow-xl">
        <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">{title}</h2>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{message}</p>

        {showNote && (
          <label className="mt-4 block">
            <span className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Admin note (optional)
            </span>
            <textarea
              value={note}
              onChange={(event) => onNoteChange(event.target.value)}
              disabled={processing}
              maxLength={500}
              rows={3}
              placeholder="Recorded with this decision…"
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 px-3 py-2.5 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:opacity-60"
            />
          </label>
        )}

        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={processing}
            className="rounded-xl border border-gray-200 dark:border-gray-700 px-4 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 transition hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={processing}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${confirmClass}`}
          >
            {processing && <Loader2 size={15} className="animate-spin" />}
            {processing ? "Processing…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

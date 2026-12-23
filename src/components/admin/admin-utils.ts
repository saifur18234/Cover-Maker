export function formatDate(value: string | Date | undefined | null): string {
  if (!value) return "Not available";
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not available"
    : date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
}

/** Shortened identifier for tables (full value available in details views). */
export function shortId(value: string | undefined | null): string {
  if (!value) return "—";
  return value.length > 10 ? `${value.slice(0, 8)}…` : value;
}

export const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700",
  approved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-600",
  cancelled: "bg-gray-100 text-gray-600",
  admin: "bg-purple-50 text-purple-700",
  user: "bg-gray-100 text-gray-600",
  guest: "bg-blue-50 text-blue-700",
  archived: "bg-gray-100 text-gray-600",
  active: "bg-emerald-50 text-emerald-700",
};

export function statusBadgeClass(status: string | undefined | null): string {
  if (!status) return STATUS_STYLES.active;
  return STATUS_STYLES[status.toLowerCase()] ?? "bg-gray-100 text-gray-600";
}

export const inputClass =
  "rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

export const selectClass = inputClass;

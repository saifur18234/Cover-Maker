"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Archive,
  ArchiveRestore,
  Eye,
  FileText,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import CoverPdfPreviewDialog from "@/components/preview/CoverPdfPreviewDialog";

type CoverItem = {
  _id: string;
  institutionName?: string;
  department?: string;
  examTitle?: string;
  courseName?: string;
  courseCode?: string;
  studentName?: string;
  logoUrl?: string | null;
  templateId?: string;
  isArchived?: boolean;
  createdAt?: string | Date;
};

async function fetchCovers(
  status: "active" | "archived",
): Promise<CoverItem[]> {
  const response = await fetch(`/api/covers?status=${status}&limit=50`);
  const data = (await response.json().catch(() => null)) as {
    items?: CoverItem[];
    error?: string;
  } | null;

  if (!response.ok) {
    throw new Error(data?.error || "Saved covers could not be loaded.");
  }
  return data?.items ?? [];
}

function formatDate(value: string | Date | undefined): string {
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

/**
 * My Covers — saved covers from GET /api/covers.
 * "Remove from profile" archives the record (isArchived=true); permanent
 * deletion is a separate, admin-approved deletion request.
 */
export default function MyCoversPage() {
  const [status, setStatus] = useState<"active" | "archived">("active");
  const [covers, setCovers] = useState<CoverItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [pdfCover, setPdfCover] = useState<CoverItem | null>(null);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(
    null,
  );

  // Note: callers setLoading(true) before invoking load() (initial state
  // is already loading). The effect below uses promise callbacks so it
  // never sets state synchronously.
  const load = useCallback(async (nextStatus: "active" | "archived") => {
    try {
      setCovers(await fetchCovers(nextStatus));
    } catch (error) {
      console.error("Load covers error:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Saved covers could not be loaded. Please try again.",
      );
      setCovers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchCovers(status)
      .then((items) => {
        if (cancelled) return;
        setCovers(items);
        setLoading(false);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        console.error("Load covers error:", error);
        toast.error(
          error instanceof Error
            ? error.message
            : "Saved covers could not be loaded. Please try again.",
        );
        setCovers([]);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [status]);

  const postAction = async (path: string, successMessage: string) => {
    const response = await fetch(path, { method: "POST" });
    const data = (await response.json().catch(() => null)) as {
      error?: string;
    } | null;
    if (!response.ok) {
      toast.error(data?.error || "Action failed. Please try again.");
      return false;
    }
    toast.success(successMessage);
    return true;
  };

  const handleArchiveToggle = async (cover: CoverItem) => {
    setBusyId(cover._id);
    try {
      const path = cover.isArchived
        ? `/api/covers/${cover._id}/restore`
        : `/api/covers/${cover._id}/archive`;
      const ok = await postAction(
        path,
        cover.isArchived
          ? "Cover restored to your profile."
          : "Cover removed from your profile.",
      );
      if (ok) await load(status);
    } catch (error) {
      console.error("Cover archive/restore error:", error);
      toast.error("Action failed. Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  const handleRequestDeletion = async (cover: CoverItem) => {
    setBusyId(cover._id);
    try {
      const response = await fetch("/api/delete-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetType: "cover", targetId: cover._id }),
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        toast.error(data?.error || "Deletion request could not be sent.");
        return;
      }

      toast.success("Cover removed successfully.");
      setConfirmingDeleteId(null);
      await load(status);
    } catch (error) {
      console.error("Deletion request error:", error);
      toast.error("Deletion request could not be sent. Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  const tabClass = (value: "active" | "archived") =>
    `rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
      status === value
        ? "bg-emerald-700 text-white"
        : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
    }`;

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">My Covers</h1>
          <p className="mt-1 text-gray-500 dark:text-gray-400">
            Covers you have saved to your account.
          </p>
        </div>
        <Link
          href="/create"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 font-medium text-white transition hover:bg-emerald-800"
        >
          <Plus size={19} />
          Create Cover
        </Link>
      </header>

      <div className="mt-6 flex gap-2">
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setStatus("active");
          }}
          className={tabClass("active")}
        >
          Active
        </button>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setStatus("archived");
          }}
          className={tabClass("archived")}
        >
          Archived
        </button>
      </div>

      {loading ? (
        <section className="mt-8 rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
          <div className="flex items-center gap-3 py-10 text-sm text-gray-500 dark:text-gray-400">
            <Loader2 size={18} className="animate-spin" />
            Loading your saved covers…
          </div>
        </section>
      ) : covers.length === 0 ? (
        <section className="mt-8 rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
          <div className="py-12 text-center">
            <FileText className="mx-auto h-12 w-12 text-gray-300" />
            <h2 className="mt-4 font-medium text-gray-700 dark:text-gray-300">
              {status === "archived"
                ? "No archived covers"
                : "No saved covers yet"}
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-gray-400">
              {status === "archived"
                ? "Covers you remove from your profile will appear here and can be restored."
                : "When you generate a cover PDF, it is saved here so you can revisit or remove it."}
            </p>
            {status === "active" && (
              <Link
                href="/create"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
              >
                <Plus size={17} />
                Create Your First Cover
              </Link>
            )}
          </div>
        </section>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {covers.map((cover) => (
            <article
              key={cover._id}
              className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate font-semibold text-gray-900 dark:text-gray-100">
                    {cover.courseName || cover.examTitle || "Cover page"}
                  </h2>
                  <p className="mt-1 truncate text-sm text-gray-500 dark:text-gray-400">
                    {cover.institutionName}
                    {cover.department ? ` · ${cover.department}` : ""}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-gray-50 dark:bg-gray-800/60 px-2.5 py-1 text-xs font-medium capitalize text-gray-600 dark:text-gray-400">
                  {cover.templateId ?? ""}
                </span>
              </div>

              <dl className="mt-4 space-y-1.5 text-sm text-gray-600 dark:text-gray-400">
                {cover.studentName && <p>Student: {cover.studentName}</p>}
                {cover.courseCode && <p>Course code: {cover.courseCode}</p>}
                <p>Saved: {formatDate(cover.createdAt)}</p>
              </dl>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPdfCover(cover)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
                >
                  <Eye size={15} />
                  Preview PDF
                </button>

                <button
                  type="button"
                  onClick={() => handleArchiveToggle(cover)}
                  disabled={busyId === cover._id}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 dark:border-gray-700 px-3 py-2 text-sm font-semibold text-gray-700 dark:text-gray-300 transition hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-60"
                >
                  {busyId === cover._id ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : cover.isArchived ? (
                    <ArchiveRestore size={15} />
                  ) : (
                    <Archive size={15} />
                  )}
                  {cover.isArchived ? "Restore" : "Remove from profile"}
                </button>

                {confirmingDeleteId !== cover._id ? (
                  <button
                    type="button"
                    onClick={() => setConfirmingDeleteId(cover._id)}
                    disabled={busyId === cover._id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 dark:border-red-900 px-3 py-2 text-sm font-semibold text-red-600 dark:text-red-400 transition hover:bg-red-50 disabled:opacity-60"
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>
                ) : (
                  <span className="inline-flex flex-wrap items-center gap-2 text-sm">
                    <span className="text-gray-600 dark:text-gray-400">
                      Remove this cover from your dashboard?
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRequestDeletion(cover)}
                      disabled={busyId === cover._id}
                      className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
                    >
                      {busyId === cover._id ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : (
                        <Trash2 size={13} />
                      )}
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingDeleteId(null)}
                      disabled={busyId === cover._id}
                      className="rounded-lg border border-gray-200 dark:border-gray-700 px-2.5 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-300 disabled:opacity-60"
                    >
                      Cancel
                    </button>
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {pdfCover && (
        <CoverPdfPreviewDialog
          cover={pdfCover}
          onClose={() => setPdfCover(null)}
        />
      )}
    </>
  );
}

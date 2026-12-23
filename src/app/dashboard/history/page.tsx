"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  History,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";

type GenerationItem = {
  _id: string;
  templateId?: string;
  createdAt?: string | Date;
  coverData?: {
    institutionName?: string;
    department?: string;
    examTitle?: string;
    courseName?: string;
    courseCode?: string;
    submittedTo?: string;
    studentName?: string;
    roll?: string;
    registration?: string;
    session?: string;
  };
};

async function fetchGenerations(page: number): Promise<{
  items: GenerationItem[];
  totalPages: number;
}> {
  const response = await fetch(`/api/generations?page=${page}&limit=20`);
  const data = (await response.json().catch(() => null)) as {
    items?: GenerationItem[];
    pagination?: { totalPages?: number };
    error?: string;
  } | null;

  if (!response.ok) {
    throw new Error(
      data?.error || "Generation history could not be loaded.",
    );
  }
  return {
    items: data?.items ?? [],
    totalPages: data?.pagination?.totalPages ?? 1,
  };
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
 * Generation History — previously generated covers from
 * GET /api/generations. Each entry can be expanded to view its stored
 * snapshot, or hidden behind an admin-approved deletion request.
 */
export default function GenerationHistoryPage() {
  const [items, setItems] = useState<GenerationItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(
    null,
  );

  // Note: callers setLoading(true) before invoking load() (initial state
  // is already loading). The effect below uses promise callbacks so it
  // never sets state synchronously.
  const load = useCallback(async (nextPage: number, append: boolean) => {
    try {
      const { items: nextItems, totalPages: pages } = await fetchGenerations(
        nextPage,
      );
      setItems((prev) => (append ? [...prev, ...nextItems] : nextItems));
      setTotalPages(pages);
    } catch (error) {
      console.error("Load generations error:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Generation history could not be loaded. Please try again.",
      );
      if (!append) setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchGenerations(1)
      .then(({ items: firstPage, totalPages: pages }) => {
        if (cancelled) return;
        setItems(firstPage);
        setTotalPages(pages);
        setLoading(false);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        console.error("Load generations error:", error);
        toast.error(
          error instanceof Error
            ? error.message
            : "Generation history could not be loaded. Please try again.",
        );
        setItems([]);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRequestDeletion = async (generation: GenerationItem) => {
    setBusyId(generation._id);
    try {
      const response = await fetch("/api/delete-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetType: "generation",
          targetId: generation._id,
        }),
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        toast.error(data?.error || "Deletion request could not be sent.");
        return;
      }

      toast.success("Removed from history successfully.");
      setConfirmingDeleteId(null);
      await load(1, false);
      setPage(1);
    } catch (error) {
      console.error("Deletion request error:", error);
      toast.error("Deletion request could not be sent. Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  const handleLoadMore = async () => {
    const nextPage = page + 1;
    setLoading(true);
    setPage(nextPage);
    await load(nextPage, true);
  };

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Generation History
          </h1>
          <p className="mt-1 text-gray-500 dark:text-gray-400">
            Covers you have previously generated as PDFs.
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

      {loading && items.length === 0 ? (
        <section className="mt-8 rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
          <div className="flex items-center gap-3 py-10 text-sm text-gray-500 dark:text-gray-400">
            <Loader2 size={18} className="animate-spin" />
            Loading your generation history…
          </div>
        </section>
      ) : items.length === 0 ? (
        <section className="mt-8 rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
          <div className="py-12 text-center">
            <History className="mx-auto h-12 w-12 text-gray-300" />
            <h2 className="mt-4 font-medium text-gray-700 dark:text-gray-300">
              No generations yet
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-gray-400">
              Every cover you generate will be listed here with its template
              and date.
            </p>
            <Link
              href="/create"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              <Plus size={17} />
              Generate a Cover
            </Link>
          </div>
        </section>
      ) : (
        <>
          <div className="mt-8 space-y-4">
            {items.map((generation) => {
              const expanded = expandedId === generation._id;
              return (
                <article
                  key={generation._id}
                  className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate font-semibold text-gray-900 dark:text-gray-100">
                        {generation.coverData?.courseName ||
                          generation.coverData?.examTitle ||
                          "Cover page"}
                      </h2>
                      <p className="mt-1 text-sm capitalize text-gray-500 dark:text-gray-400">
                        {generation.templateId ?? ""} template ·{" "}
                        {formatDate(generation.createdAt)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(expanded ? null : generation._id)
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-gray-200 dark:border-gray-700 px-3 py-2 text-sm font-semibold text-gray-700 dark:text-gray-300 transition hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                      {expanded ? (
                        <ChevronUp size={15} />
                      ) : (
                        <ChevronDown size={15} />
                      )}
                      {expanded ? "Hide details" : "View details"}
                    </button>
                  </div>

                  {expanded && generation.coverData && (
                    <dl className="mt-4 grid gap-x-6 gap-y-1.5 border-t border-gray-100 dark:border-gray-800 pt-4 text-sm text-gray-600 dark:text-gray-400 sm:grid-cols-2">
                      {[
                        ["Institution", generation.coverData.institutionName],
                        ["Department", generation.coverData.department],
                        ["Exam", generation.coverData.examTitle],
                        ["Course", generation.coverData.courseName],
                        ["Course code", generation.coverData.courseCode],
                        ["Submitted to", generation.coverData.submittedTo],
                        ["Student", generation.coverData.studentName],
                        ["Roll", generation.coverData.roll],
                        ["Registration", generation.coverData.registration],
                        ["Session", generation.coverData.session],
                      ].map(([label, value]) =>
                        value ? (
                          <p key={label}>
                            <span className="text-gray-400">{label}: </span>
                            {value}
                          </p>
                        ) : null,
                      )}
                    </dl>
                  )}

                  <div className="mt-4">
                    {confirmingDeleteId !== generation._id ? (
                      <button
                        type="button"
                        onClick={() => setConfirmingDeleteId(generation._id)}
                        disabled={busyId === generation._id}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 dark:border-red-900 px-3 py-2 text-sm font-semibold text-red-600 dark:text-red-400 transition hover:bg-red-50 disabled:opacity-60"
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    ) : (
                      <span className="inline-flex flex-wrap items-center gap-2 text-sm">
                        <span className="text-gray-600 dark:text-gray-400">
                          Remove this generation from your history?
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRequestDeletion(generation)}
                          disabled={busyId === generation._id}
                          className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
                        >
                          {busyId === generation._id ? (
                            <Loader2 size={13} className="animate-spin" />
                          ) : (
                            <Trash2 size={13} />
                          )}
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmingDeleteId(null)}
                          disabled={busyId === generation._id}
                          className="rounded-lg border border-gray-200 dark:border-gray-700 px-2.5 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-300 disabled:opacity-60"
                        >
                          Cancel
                        </button>
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {page < totalPages && (
            <button
              type="button"
              onClick={handleLoadMore}
              disabled={loading}
              className="mt-6 inline-flex items-center gap-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-5 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300 transition hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-60"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              Load more
            </button>
          )}
        </>
      )}
    </>
  );
}

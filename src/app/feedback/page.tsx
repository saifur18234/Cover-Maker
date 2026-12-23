"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Info, Loader2, MessageSquareQuote, Shield, Star } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import { formatDate } from "@/components/admin/admin-utils";

type PublicFeedback = {
  _id: string;
  displayName: string;
  message: string;
  rating?: number;
  adminReply?: string;
  repliedAt?: string;
  createdAt?: string;
};

async function fetchApproved(page: number) {
  const response = await fetch(`/api/feedback?page=${page}&limit=12`);
  const data = (await response.json().catch(() => null)) as {
    items?: PublicFeedback[];
    pagination?: { total: number; totalPages: number };
    error?: string;
  } | null;

  if (!response.ok) {
    throw new Error(data?.error || "Feedback could not be loaded.");
  }

  return {
    items: data?.items ?? [],
    totalPages: data?.pagination?.totalPages ?? 1,
  };
}

function Stars({ rating }: { rating?: number }) {
  if (!rating) return null;
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          size={15}
          className={
            value <= rating
              ? "fill-amber-400 text-amber-400"
              : "text-gray-300 dark:text-gray-600"
          }
        />
      ))}
    </span>
  );
}

/** Public page listing admin-approved feedback (pending/rejected never shown). */
export default function FeedbackPage() {
  const [items, setItems] = useState<PublicFeedback[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPage = useCallback(async (nextPage: number, append: boolean) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchApproved(nextPage);
      setItems((prev) => (append ? [...prev, ...result.items] : result.items));
      setTotalPages(result.totalPages);
    } catch (err) {
      console.error("Public feedback load error:", err);
      setError(
        err instanceof Error ? err.message : "Feedback could not be loaded.",
      );
      if (!append) setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchApproved(1)
      .then((result) => {
        if (cancelled) return;
        setItems(result.items);
        setTotalPages(result.totalPages);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        console.error("Public feedback load error:", err);
        setError(
          err instanceof Error ? err.message : "Feedback could not be loaded.",
        );
        setItems([]);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLoadMore = async () => {
    const nextPage = page + 1;
    setPage(nextPage);
    await loadPage(nextPage, true);
  };

  return (
    <main className="min-h-screen bg-[#f8faf9] dark:bg-gray-950">
      <Navbar />

      <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        <header className="mx-auto max-w-2xl text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-50">
            User Feedback
          </h1>
          <p className="mt-3 leading-7 text-gray-500 dark:text-gray-400">
            What our users say about CoverMaker. Approved feedback and
            responses from the CoverMaker team.
          </p>
        </header>

        {error && (
          <div className="mx-auto mt-8 flex max-w-2xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-100 bg-red-50 dark:bg-red-950 px-5 py-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
            <p className="flex items-start gap-2">
              <Info size={18} className="mt-0.5 shrink-0" />
              {error}
            </p>
            <button
              type="button"
              onClick={() => void loadPage(1, false)}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-white dark:bg-gray-900 px-3 py-2 font-semibold text-red-700 dark:text-red-300 shadow-sm transition hover:bg-red-100 disabled:opacity-60 dark:bg-gray-900 dark:text-red-300"
            >
              {loading && <Loader2 size={15} className="animate-spin" />}
              Retry
            </button>
          </div>
        )}

        {loading && items.length === 0 ? (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900"
              >
                <div className="h-4 w-28 animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
                <div className="mt-4 h-4 w-full animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
                <div className="mt-2 h-4 w-3/4 animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
                <div className="mt-4 h-4 w-20 animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
              </div>
            ))}
          </div>
        ) : items.length === 0 && !error ? (
          <section className="mx-auto mt-10 max-w-xl rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-8 text-center shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <MessageSquareQuote className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
            <h2 className="mt-4 font-medium text-gray-700 dark:text-gray-200">
              No feedback yet
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-gray-400 dark:text-gray-500">
              Be the first to share your experience with CoverMaker.
            </p>
            <Link
              href="/#feedback"
              className="mt-6 inline-block rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              Share your feedback
            </Link>
          </section>
        ) : (
          <>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((feedback) => (
                <article
                  key={feedback._id}
                  className="flex flex-col rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate font-semibold text-gray-900 dark:text-gray-50">
                        {feedback.displayName}
                      </h2>
                      <p className="mt-0.5 text-xs text-gray-400 dark:text-gray-500">
                        {formatDate(feedback.createdAt)}
                      </p>
                    </div>
                    <Stars rating={feedback.rating} />
                  </div>

                  <p className="mt-4 flex-1 text-sm leading-6 whitespace-pre-wrap text-gray-700 dark:text-gray-300">
                    {feedback.message}
                  </p>

                  {feedback.adminReply && (
                    <div className="mt-5 rounded-xl bg-emerald-50 dark:bg-emerald-950 px-4 py-3 dark:bg-emerald-950">
                      <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-emerald-700 uppercase dark:text-emerald-400">
                        <Shield size={13} />
                        Admin Response
                      </p>
                      <p className="mt-1.5 text-sm leading-6 whitespace-pre-wrap text-emerald-900 dark:text-emerald-100">
                        {feedback.adminReply}
                      </p>
                      {feedback.repliedAt && (
                        <p className="mt-1 text-xs text-emerald-600/80 dark:text-emerald-500">
                          {formatDate(feedback.repliedAt)}
                        </p>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>

            {page < totalPages && (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={() => void handleLoadMore()}
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-5 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300 shadow-sm transition hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800"
                >
                  {loading && <Loader2 size={16} className="animate-spin" />}
                  Load more feedback
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

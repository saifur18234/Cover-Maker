"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Check,
  Info,
  Loader2,
  MessageSquareReply,
  Star,
  Trash2,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import AdminConfirmDialog from "@/components/admin/AdminConfirmDialog";
import AdminPagination from "@/components/admin/AdminPagination";
import {
  formatDate,
  statusBadgeClass,
} from "@/components/admin/admin-utils";

type AdminFeedback = {
  _id: string;
  displayName: string;
  message: string;
  rating?: number;
  userId?: string | null;
  status?: string;
  adminReply?: string;
  repliedAt?: string;
  createdAt?: string;
};

async function fetchAdminFeedback(status: string, page: number) {
  const params = new URLSearchParams({ page: String(page), limit: "10" });
  if (status) params.set("status", status);

  const response = await fetch(`/api/admin/feedback?${params.toString()}`);
  const data = (await response.json().catch(() => null)) as {
    items?: AdminFeedback[];
    pagination?: { total: number; totalPages: number };
    error?: string;
  } | null;

  if (!response.ok) {
    throw new Error(data?.error || "Feedback could not be loaded.");
  }

  return {
    items: data?.items ?? [],
    total: data?.pagination?.total ?? 0,
    totalPages: data?.pagination?.totalPages ?? 1,
  };
}

const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
] as const;

function Stars({ rating }: { rating?: number }) {
  if (!rating) return <span className="text-gray-400 dark:text-gray-500">—</span>;
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          size={14}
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

type ReplyTarget = { item: AdminFeedback } | null;
type DeleteTarget = { item: AdminFeedback } | null;

export default function AdminFeedbackPage() {
  const [items, setItems] = useState<AdminFeedback[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<string>("pending");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [replyTarget, setReplyTarget] = useState<ReplyTarget>(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [savingReply, setSavingReply] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);

  const load = useCallback(async (nextStatus: string, nextPage: number) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchAdminFeedback(nextStatus, nextPage);
      setItems(result.items);
      setTotal(result.total);
      setTotalPages(result.totalPages);
    } catch (err) {
      console.error("Admin feedback load error:", err);
      setError(
        err instanceof Error ? err.message : "Feedback could not be loaded.",
      );
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchAdminFeedback(status, page)
      .then((result) => {
        if (cancelled) return;
        setItems(result.items);
        setTotal(result.total);
        setTotalPages(result.totalPages);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        console.error("Admin feedback load error:", err);
        setError(
          err instanceof Error ? err.message : "Feedback could not be loaded.",
        );
        setItems([]);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [page, status]);

  const patchFeedback = async (id: string, body: Record<string, unknown>) => {
    const response = await fetch(`/api/admin/feedback/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await response.json().catch(() => null)) as {
      error?: string;
    } | null;
    if (!response.ok) {
      throw new Error(data?.error || "Feedback could not be updated.");
    }
    return data;
  };

  const handleStatusChange = async (
    item: AdminFeedback,
    nextStatus: "approved" | "rejected",
  ) => {
    setBusyId(item._id);
    try {
      await patchFeedback(item._id, { status: nextStatus });
      toast.success(
        nextStatus === "approved"
          ? "Feedback approved and now public."
          : "Feedback rejected.",
      );
      await load(status, page);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Feedback could not be updated.",
      );
    } finally {
      setBusyId(null);
    }
  };

  const openReply = (item: AdminFeedback) => {
    setReplyDraft(item.adminReply ?? "");
    setReplyTarget({ item });
  };

  const handleSaveReply = async () => {
    if (!replyTarget || savingReply) return;
    const trimmed = replyDraft.trim();
    if (!trimmed) {
      toast.error("Reply cannot be empty.");
      return;
    }

    setSavingReply(true);
    try {
      await patchFeedback(replyTarget.item._id, { adminReply: trimmed });
      toast.success("Admin reply saved.");
      setReplyTarget(null);
      await load(status, page);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Reply could not be saved.",
      );
    } finally {
      setSavingReply(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || busyId) return;
    setBusyId(deleteTarget.item._id);
    try {
      const response = await fetch(
        `/api/admin/feedback/${deleteTarget.item._id}`,
        { method: "DELETE" },
      );
      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!response.ok) {
        toast.error(data?.error || "Feedback could not be deleted.");
        return;
      }
      toast.success("Feedback deleted.");
      setDeleteTarget(null);
      await load(status, page);
    } catch (err) {
      console.error("Feedback delete error:", err);
      toast.error("Feedback could not be deleted. Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  const tabClass = (value: string) =>
    `rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
      status === value
        ? "bg-emerald-700 text-white"
        : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
    }`;

  const actionButtonClass =
    "inline-flex items-center gap-1.5 rounded-lg border border-gray-200 dark:border-gray-700 px-3 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-300 transition hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-60 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800";

  return (
    <>
      <header>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50">
          Feedback Management
        </h1>
        <p className="mt-1 text-gray-500 dark:text-gray-400">
          Review submitted feedback, approve or reject it, and reply publicly.
        </p>
      </header>

      <div className="mt-6 flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => {
              setStatus(tab.value);
              setPage(1);
            }}
            className={tabClass(tab.value)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-100 bg-red-50 dark:bg-red-950 px-5 py-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          <p className="flex items-start gap-2">
            <Info size={18} className="mt-0.5 shrink-0" />
            {error}
          </p>
          <button
            type="button"
            onClick={() => void load(status, page)}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-white dark:bg-gray-900 px-3 py-2 font-semibold text-red-700 dark:text-red-300 shadow-sm transition hover:bg-red-100 disabled:opacity-60 dark:bg-gray-900 dark:text-red-300"
          >
            {loading && <Loader2 size={15} className="animate-spin" />}
            Retry
          </button>
        </div>
      )}

      <section className="mt-6 overflow-hidden rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 text-xs tracking-wide text-gray-400 uppercase dark:border-gray-800 dark:text-gray-500">
                <th className="px-6 py-4 font-semibold">Author</th>
                <th className="px-6 py-4 font-semibold">Feedback</th>
                <th className="px-6 py-4 font-semibold">Rating</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Submitted</th>
                <th className="px-6 py-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-400 dark:text-gray-500">
                    <Loader2 size={18} className="mr-2 inline animate-spin" />
                    Loading feedback…
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-400 dark:text-gray-500">
                    {error
                      ? "Feedback could not be loaded."
                      : status === "pending"
                        ? "No pending feedback."
                        : "No feedback found."}
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr
                    key={item._id}
                    className="border-b border-gray-50 last:border-0 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800/60"
                  >
                    <td className="px-6 py-4 font-medium whitespace-nowrap text-gray-900 dark:text-gray-50">
                      {item.displayName}
                      {item.userId && (
                        <span className="block text-xs font-normal text-gray-400 dark:text-gray-500">
                          Signed-in user
                        </span>
                      )}
                    </td>
                    <td className="max-w-[320px] px-6 py-4 text-gray-600 dark:text-gray-300">
                      <p className="line-clamp-3 whitespace-pre-wrap">{item.message}</p>
                      {item.adminReply && (
                        <p className="mt-2 rounded-lg bg-emerald-50 dark:bg-emerald-950 px-3 py-2 text-xs whitespace-pre-wrap text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100">
                          <span className="font-semibold">Admin Response:</span>{" "}
                          {item.adminReply}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Stars rating={item.rating} />
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusBadgeClass(item.status)}`}
                      >
                        {item.status || "pending"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-300">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-2">
                        {item.status !== "approved" && (
                          <button
                            type="button"
                            onClick={() => void handleStatusChange(item, "approved")}
                            disabled={busyId === item._id}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
                          >
                            {busyId === item._id ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <Check size={14} />
                            )}
                            Approve
                          </button>
                        )}
                        {item.status !== "rejected" && (
                          <button
                            type="button"
                            onClick={() => void handleStatusChange(item, "rejected")}
                            disabled={busyId === item._id}
                            className={actionButtonClass}
                          >
                            <X size={14} />
                            Reject
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openReply(item)}
                          disabled={busyId === item._id}
                          className={actionButtonClass}
                        >
                          <MessageSquareReply size={14} />
                          {item.adminReply ? "Edit reply" : "Reply"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ item })}
                          disabled={busyId === item._id}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 dark:border-red-900 px-3 py-1.5 text-xs font-semibold text-red-600 dark:text-red-400 transition hover:bg-red-50 disabled:opacity-60 dark:border-red-900 dark:hover:bg-red-950"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {!loading && !error && (
        <AdminPagination
          page={page}
          totalPages={totalPages}
          total={total}
          onPageChange={setPage}
        />
      )}

      <AdminConfirmDialog
        open={replyTarget !== null}
        title={replyTarget?.item.adminReply ? "Edit admin reply" : "Reply to feedback"}
        message={
          replyTarget
            ? `From ${replyTarget.item.displayName}: “${replyTarget.item.message.slice(0, 160)}${replyTarget.item.message.length > 160 ? "…" : ""}”`
            : ""
        }
        confirmLabel="Save reply"
        showNote
        note={replyDraft}
        onNoteChange={setReplyDraft}
        processing={savingReply}
        onConfirm={() => void handleSaveReply()}
        onCancel={() => setReplyTarget(null)}
      />

      <AdminConfirmDialog
        open={deleteTarget !== null}
        title="Delete this feedback?"
        message="This permanently deletes the feedback record. This cannot be undone."
        confirmLabel="Delete feedback"
        destructive
        note=""
        onNoteChange={() => undefined}
        processing={busyId !== null}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}

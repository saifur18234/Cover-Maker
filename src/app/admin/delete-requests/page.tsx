"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Info, Loader2, X } from "lucide-react";
import toast from "react-hot-toast";
import AdminConfirmDialog from "@/components/admin/AdminConfirmDialog";
import AdminPagination from "@/components/admin/AdminPagination";
import {
  formatDate,
  shortId,
  statusBadgeClass,
} from "@/components/admin/admin-utils";

type DeleteRequestItem = {
  _id: string;
  ownerType?: string;
  userId?: string | null;
  anonymousId?: string | null;
  coverId?: string | null;
  generationId?: string | null;
  reason?: string;
  status?: string;
  reviewedBy?: string | null;
  reviewedAt?: string;
  adminNote?: string;
  createdAt?: string;
};

async function fetchDeleteRequests(status: string, page: number) {
  const params = new URLSearchParams({ page: String(page), limit: "10" });
  if (status) params.set("status", status);

  const response = await fetch(
    `/api/admin/delete-requests?${params.toString()}`,
  );
  const data = (await response.json().catch(() => null)) as {
    items?: DeleteRequestItem[];
    pagination?: { total: number; totalPages: number };
    error?: string;
  } | null;

  if (!response.ok) {
    throw new Error(data?.error || "Deletion requests could not be loaded.");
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
  { value: "cancelled", label: "Cancelled" },
] as const;

type PendingAction = {
  request: DeleteRequestItem;
  action: "approve" | "reject";
} | null;

export default function AdminDeleteRequestsPage() {
  const [items, setItems] = useState<DeleteRequestItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<string>("pending");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [adminNote, setAdminNote] = useState("");
  const [processing, setProcessing] = useState(false);

  const load = useCallback(async (nextStatus: string, nextPage: number) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchDeleteRequests(nextStatus, nextPage);
      setItems(result.items);
      setTotal(result.total);
      setTotalPages(result.totalPages);
    } catch (err) {
      console.error("Admin delete-requests load error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Deletion requests could not be loaded.",
      );
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchDeleteRequests(status, page)
      .then((result) => {
        if (cancelled) return;
        setItems(result.items);
        setTotal(result.total);
        setTotalPages(result.totalPages);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        console.error("Admin delete-requests load error:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Deletion requests could not be loaded.",
        );
        setItems([]);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [page, status]);

  const openAction = (
    request: DeleteRequestItem,
    action: "approve" | "reject",
  ) => {
    setAdminNote("");
    setPendingAction({ request, action });
  };

  const handleConfirm = async () => {
    if (!pendingAction || processing) return;

    const { request, action } = pendingAction;
    setProcessing(true);
    try {
      const response = await fetch(
        `/api/admin/delete-requests/${request._id}/${action}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            adminNote: adminNote.trim() || undefined,
          }),
        },
      );
      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        toast.error(
          data?.error || "The request could not be processed. Please retry.",
        );
        return;
      }

      toast.success(
        action === "approve"
          ? "Deletion approved — the item has been permanently deleted."
          : "Deletion request rejected — the item is visible to its owner again.",
      );
      setPendingAction(null);
      await load(status, page);
    } catch (err) {
      console.error("Admin delete-request action error:", err);
      toast.error("The request could not be processed. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  const tabClass = (value: string) =>
    `rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
      status === value
        ? "bg-emerald-700 text-white"
        : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
    }`;

  return (
    <>
      <header>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Deletion Requests</h1>
        <p className="mt-1 text-gray-500 dark:text-gray-400">
          Review permanent-deletion requests. Approving deletes the record
          (and, for covers, its generations); rejecting restores visibility.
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
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-100 bg-red-50 dark:bg-red-950 px-5 py-4 text-sm text-red-700 dark:text-red-300">
          <p className="flex items-start gap-2">
            <Info size={18} className="mt-0.5 shrink-0" />
            {error}
          </p>
          <button
            type="button"
            onClick={() => void load(status, page)}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-white dark:bg-gray-900 px-3 py-2 font-semibold text-red-700 dark:text-red-300 shadow-sm transition hover:bg-red-100 disabled:opacity-60"
          >
            {loading && <Loader2 size={15} className="animate-spin" />}
            Retry
          </button>
        </div>
      )}

      <section className="mt-6 overflow-hidden rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 text-xs tracking-wide text-gray-400 uppercase">
                <th className="px-6 py-4 font-semibold">Request</th>
                <th className="px-6 py-4 font-semibold">Owner</th>
                <th className="px-6 py-4 font-semibold">Requested Item</th>
                <th className="px-6 py-4 font-semibold">Reason</th>
                <th className="px-6 py-4 font-semibold">Requested</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                    <Loader2 size={18} className="mr-2 inline animate-spin" />
                    Loading deletion requests…
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                    {error
                      ? "Deletion requests could not be loaded."
                      : status === "pending"
                        ? "No pending deletion requests."
                        : "No deletion requests found."}
                  </td>
                </tr>
              ) : (
                items.map((request) => {
                  const isPending = request.status === "pending";
                  return (
                    <tr
                      key={request._id}
                      className="border-b border-gray-50 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                      <td className="px-6 py-4 font-medium whitespace-nowrap text-gray-900 dark:text-gray-100">
                        {shortId(request._id)}
                        {request.reviewedAt && (
                          <span className="block text-xs font-normal text-gray-400">
                            Reviewed {formatDate(request.reviewedAt)}
                          </span>
                        )}
                        {request.adminNote && (
                          <span className="block max-w-[200px] text-xs font-normal text-gray-400">
                            “{request.adminNote}”
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusBadgeClass(request.ownerType)}`}
                        >
                          {request.ownerType || "—"}
                        </span>
                        <span className="mt-1 block text-xs text-gray-400">
                          {shortId(request.userId || request.anonymousId)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-400">
                        {request.coverId ? "Cover" : "Generation"} ·{" "}
                        {shortId(request.coverId || request.generationId)}
                      </td>
                      <td className="max-w-[220px] truncate px-6 py-4 text-gray-600 dark:text-gray-400">
                        {request.reason || "—"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-400">
                        {formatDate(request.createdAt)}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusBadgeClass(request.status)}`}
                        >
                          {request.status || "—"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {isPending ? (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => openAction(request, "approve")}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700"
                            >
                              <Check size={14} />
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => openAction(request, "reject")}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 dark:border-gray-700 px-3 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-300 transition hover:bg-gray-50 dark:hover:bg-gray-800"
                            >
                              <X size={14} />
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">Reviewed</span>
                        )}
                      </td>
                    </tr>
                  );
                })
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
        open={pendingAction !== null}
        title={
          pendingAction?.action === "approve"
            ? "Approve permanent deletion?"
            : "Reject deletion request?"
        }
        message={
          pendingAction?.action === "approve"
            ? "This permanently deletes the requested cover or generation. This cannot be undone."
            : "The item was hidden while the request was pending and will become visible to its owner again."
        }
        confirmLabel={
          pendingAction?.action === "approve" ? "Approve deletion" : "Reject request"
        }
        destructive={pendingAction?.action === "approve"}
        showNote
        note={adminNote}
        onNoteChange={setAdminNote}
        processing={processing}
        onConfirm={() => void handleConfirm()}
        onCancel={() => setPendingAction(null)}
      />
    </>
  );
}

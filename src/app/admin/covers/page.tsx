"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Eye, FileDown, Info, Loader2, Search, X } from "lucide-react";
import AdminPagination from "@/components/admin/AdminPagination";
import CoverPdfPreviewDialog from "@/components/preview/CoverPdfPreviewDialog";
import {
  formatDate,
  inputClass,
  selectClass,
  statusBadgeClass,
} from "@/components/admin/admin-utils";

type AdminCover = {
  _id: string;
  ownerType?: string;
  userId?: string | null;
  anonymousId?: string | null;
  institutionType?: string;
  institutionName?: string;
  department?: string;
  examTitle?: string;
  courseName?: string;
  courseCode?: string;
  submittedTo?: string;
  teacherDesignation?: string;
  studentName?: string;
  roll?: string;
  registration?: string;
  session?: string;
  mobile?: string;
  logoUrl?: string | null;
  templateId?: string;
  isArchived?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

type Filters = { ownerType: string; archived: string; templateId: string };

async function fetchCovers(page: number, search: string, filters: Filters) {
  const params = new URLSearchParams({ page: String(page), limit: "10" });
  if (search) params.set("search", search);
  if (filters.ownerType) params.set("ownerType", filters.ownerType);
  if (filters.templateId) params.set("templateId", filters.templateId);
  if (filters.archived === "active") params.set("isArchived", "false");
  if (filters.archived === "archived") params.set("isArchived", "true");

  const response = await fetch(`/api/admin/covers?${params.toString()}`);
  const data = (await response.json().catch(() => null)) as {
    items?: AdminCover[];
    pagination?: { total: number; totalPages: number };
    error?: string;
  } | null;

  if (!response.ok) {
    throw new Error(data?.error || "Covers could not be loaded.");
  }

  return {
    items: data?.items ?? [],
    total: data?.pagination?.total ?? 0,
    totalPages: data?.pagination?.totalPages ?? 1,
  };
}

const EMPTY_FILTERS: Filters = { ownerType: "", archived: "", templateId: "" };

export default function AdminCoversPage() {
  const [covers, setCovers] = useState<AdminCover[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<AdminCover | null>(null);
  const [pdfCover, setPdfCover] = useState<AdminCover | null>(null);

  const load = useCallback(
    async (nextPage: number, nextSearch: string, nextFilters: Filters) => {
      setLoading(true);
      setError(null);
      try {
        const result = await fetchCovers(nextPage, nextSearch, nextFilters);
        setCovers(result.items);
        setTotal(result.total);
        setTotalPages(result.totalPages);
      } catch (err) {
        console.error("Admin covers load error:", err);
        setError(
          err instanceof Error ? err.message : "Covers could not be loaded.",
        );
        setCovers([]);
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    let cancelled = false;
    fetchCovers(page, search, filters)
      .then((result) => {
        if (cancelled) return;
        setCovers(result.items);
        setTotal(result.total);
        setTotalPages(result.totalPages);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        console.error("Admin covers load error:", err);
        setError(
          err instanceof Error ? err.message : "Covers could not be loaded.",
        );
        setCovers([]);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [page, search, filters]);

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleFilterChange = (next: Filters) => {
    setFilters(next);
    setPage(1);
  };

  return (
    <>
      <header>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Covers</h1>
        <p className="mt-1 text-gray-500 dark:text-gray-400">
          All saved covers across users and guests. Viewing only — records
          are managed by their owners.
        </p>
      </header>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <form onSubmit={handleSearch} className="flex items-center gap-2">
          <div className="relative">
            <Search
              size={16}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-gray-400"
            />
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search student, institution, course…"
              className={`${inputClass} w-64 pl-9`}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
          >
            Search
          </button>
        </form>

        <select
          value={filters.ownerType}
          onChange={(event) =>
            handleFilterChange({ ...filters, ownerType: event.target.value })
          }
          className={selectClass}
          aria-label="Filter by owner type"
        >
          <option value="">All owners</option>
          <option value="user">Users</option>
          <option value="guest">Guests</option>
        </select>

        <select
          value={filters.archived}
          onChange={(event) =>
            handleFilterChange({ ...filters, archived: event.target.value })
          }
          className={selectClass}
          aria-label="Filter by archive status"
        >
          <option value="">Active + archived</option>
          <option value="active">Active</option>
          <option value="archived">Archived</option>
        </select>

        <select
          value={filters.templateId}
          onChange={(event) =>
            handleFilterChange({ ...filters, templateId: event.target.value })
          }
          className={selectClass}
          aria-label="Filter by template"
        >
          <option value="">All templates</option>
          <option value="classic">Classic</option>
          <option value="elegant">Elegant</option>
          <option value="minimal">Minimal</option>
          <option value="minimalist">Minimalist</option>
        </select>
      </div>

      {error && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-100 bg-red-50 dark:bg-red-950 px-5 py-4 text-sm text-red-700 dark:text-red-300">
          <p className="flex items-start gap-2">
            <Info size={18} className="mt-0.5 shrink-0" />
            {error}
          </p>
          <button
            type="button"
            onClick={() => void load(page, search, filters)}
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
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 text-xs tracking-wide text-gray-400 uppercase">
                <th className="px-6 py-4 font-semibold">Student</th>
                <th className="px-6 py-4 font-semibold">Institution</th>
                <th className="px-6 py-4 font-semibold">Course</th>
                <th className="px-6 py-4 font-semibold">Template</th>
                <th className="px-6 py-4 font-semibold">Owner</th>
                <th className="px-6 py-4 font-semibold">Created</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-gray-400">
                    <Loader2 size={18} className="mr-2 inline animate-spin" />
                    Loading covers…
                  </td>
                </tr>
              ) : covers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-gray-400">
                    {error ? "Covers could not be loaded." : "No covers found."}
                  </td>
                </tr>
              ) : (
                covers.map((cover) => (
                  <tr
                    key={cover._id}
                    className="border-b border-gray-50 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-100">
                      {cover.studentName || "—"}
                    </td>
                    <td className="max-w-[220px] truncate px-6 py-4 text-gray-600 dark:text-gray-400">
                      {cover.institutionName || "—"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-400">
                      {cover.courseName || "—"}
                      {cover.courseCode ? (
                        <span className="text-gray-400"> ({cover.courseCode})</span>
                      ) : null}
                    </td>
                    <td className="px-6 py-4 capitalize text-gray-600 dark:text-gray-400">
                      {cover.templateId || "—"}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusBadgeClass(cover.ownerType)}`}
                      >
                        {cover.ownerType || "—"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-400">
                      {formatDate(cover.createdAt)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadgeClass(cover.isArchived ? "archived" : "active")}`}
                      >
                        {cover.isArchived ? "Archived" : "Active"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        type="button"
                        onClick={() => setSelected(cover)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 dark:border-gray-700 px-3 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-300 transition hover:bg-gray-50 dark:hover:bg-gray-800"
                      >
                        <Eye size={14} />
                        View
                      </button>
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

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Cover details"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label="Close cover details"
            onClick={() => setSelected(null)}
            className="absolute inset-0 bg-black/40"
          />
          <div className="relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white dark:bg-gray-900 p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">Cover Details</h2>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="rounded-lg p-1.5 text-gray-500 dark:text-gray-400 transition hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <X size={18} />
              </button>
            </div>
            <dl className="mt-5 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              {[
                ["Student", selected.studentName],
                ["Roll", selected.roll],
                ["Registration", selected.registration],
                ["Session", selected.session],
                ["Mobile", selected.mobile],
                ["Institution", selected.institutionName],
                ["Type", selected.institutionType],
                ["Department", selected.department],
                ["Exam", selected.examTitle],
                ["Course", selected.courseName],
                ["Course code", selected.courseCode],
                ["Submitted to", selected.submittedTo],
                ["Teacher designation", selected.teacherDesignation],
                ["Template", selected.templateId],
                ["Owner type", selected.ownerType],
                ["Status", selected.isArchived ? "Archived" : "Active"],
                ["Created", formatDate(selected.createdAt)],
                ["Updated", formatDate(selected.updatedAt)],
              ].map(([label, value]) =>
                value ? (
                  <div key={label}>
                    <dt className="text-gray-400">{label}</dt>
                    <dd className="mt-0.5 font-medium break-words text-gray-900 dark:text-gray-100">
                      {value}
                    </dd>
                  </div>
                ) : null,
              )}
            </dl>
            <p className="mt-5 text-xs text-gray-400">
              Cover ID: {selected._id}
              {selected.userId ? ` · User ID: ${selected.userId}` : ""}
              {selected.anonymousId ? ` · Guest ID: ${selected.anonymousId}` : ""}
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-gray-100 dark:border-gray-800 pt-5">
              <button
                type="button"
                onClick={() => setPdfCover(selected)}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
              >
                <FileDown size={17} />
                Preview PDF
              </button>
            </div>
          </div>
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

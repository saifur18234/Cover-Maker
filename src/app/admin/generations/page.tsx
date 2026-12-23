"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Eye, Info, Loader2, Search, X } from "lucide-react";
import AdminPagination from "@/components/admin/AdminPagination";
import {
  formatDate,
  inputClass,
  selectClass,
  shortId,
  statusBadgeClass,
} from "@/components/admin/admin-utils";

type AdminGeneration = {
  _id: string;
  ownerType?: string;
  userId?: string | null;
  anonymousId?: string | null;
  coverId?: string | null;
  templateId?: string;
  createdAt?: string;
  coverData?: {
    institutionName?: string;
    courseName?: string;
    courseCode?: string;
    studentName?: string;
    examTitle?: string;
  };
};

type Filters = { ownerType: string; templateId: string };

async function fetchGenerations(
  page: number,
  search: string,
  filters: Filters,
) {
  const params = new URLSearchParams({ page: String(page), limit: "10" });
  if (search) params.set("search", search);
  if (filters.ownerType) params.set("ownerType", filters.ownerType);
  if (filters.templateId) params.set("templateId", filters.templateId);

  const response = await fetch(`/api/admin/generations?${params.toString()}`);
  const data = (await response.json().catch(() => null)) as {
    items?: AdminGeneration[];
    pagination?: { total: number; totalPages: number };
    error?: string;
  } | null;

  if (!response.ok) {
    throw new Error(data?.error || "Generations could not be loaded.");
  }

  return {
    items: data?.items ?? [],
    total: data?.pagination?.total ?? 0,
    totalPages: data?.pagination?.totalPages ?? 1,
  };
}

const EMPTY_FILTERS: Filters = { ownerType: "", templateId: "" };

export default function AdminGenerationsPage() {
  const [generations, setGenerations] = useState<AdminGeneration[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<AdminGeneration | null>(null);

  const load = useCallback(
    async (nextPage: number, nextSearch: string, nextFilters: Filters) => {
      setLoading(true);
      setError(null);
      try {
        const result = await fetchGenerations(
          nextPage,
          nextSearch,
          nextFilters,
        );
        setGenerations(result.items);
        setTotal(result.total);
        setTotalPages(result.totalPages);
      } catch (err) {
        console.error("Admin generations load error:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Generations could not be loaded.",
        );
        setGenerations([]);
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    let cancelled = false;
    fetchGenerations(page, search, filters)
      .then((result) => {
        if (cancelled) return;
        setGenerations(result.items);
        setTotal(result.total);
        setTotalPages(result.totalPages);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        console.error("Admin generations load error:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Generations could not be loaded.",
        );
        setGenerations([]);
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
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Generations</h1>
        <p className="mt-1 text-gray-500 dark:text-gray-400">
          Every recorded PDF generation across users and guests.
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
              placeholder="Search student, course, or ID…"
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
                <th className="px-6 py-4 font-semibold">Generation ID</th>
                <th className="px-6 py-4 font-semibold">Owner</th>
                <th className="px-6 py-4 font-semibold">Student / Course</th>
                <th className="px-6 py-4 font-semibold">Template</th>
                <th className="px-6 py-4 font-semibold">Cover</th>
                <th className="px-6 py-4 font-semibold">Created</th>
                <th className="px-6 py-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                    <Loader2 size={18} className="mr-2 inline animate-spin" />
                    Loading generations…
                  </td>
                </tr>
              ) : generations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                    {error
                      ? "Generations could not be loaded."
                      : "No generations found."}
                  </td>
                </tr>
              ) : (
                generations.map((generation) => (
                  <tr
                    key={generation._id}
                    className="border-b border-gray-50 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-100">
                      {shortId(generation._id)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusBadgeClass(generation.ownerType)}`}
                      >
                        {generation.ownerType || "—"}
                      </span>
                      <span className="mt-1 block text-xs text-gray-400">
                        {shortId(
                          generation.userId || generation.anonymousId,
                        )}
                      </span>
                    </td>
                    <td className="max-w-[220px] truncate px-6 py-4 text-gray-600 dark:text-gray-400">
                      {generation.coverData?.studentName || "—"}
                      <span className="block text-xs text-gray-400">
                        {generation.coverData?.courseName || ""}
                        {generation.coverData?.courseCode
                          ? ` (${generation.coverData.courseCode})`
                          : ""}
                      </span>
                    </td>
                    <td className="px-6 py-4 capitalize text-gray-600 dark:text-gray-400">
                      {generation.templateId || "—"}
                    </td>
                    <td className="px-6 py-4 text-gray-600 dark:text-gray-400">
                      {generation.coverId ? shortId(generation.coverId) : "—"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-400">
                      {formatDate(generation.createdAt)}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        type="button"
                        onClick={() => setSelected(generation)}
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
          aria-label="Generation details"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label="Close generation details"
            onClick={() => setSelected(null)}
            className="absolute inset-0 bg-black/40"
          />
          <div className="relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white dark:bg-gray-900 p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                Generation Details
              </h2>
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
                ["Generation ID", selected._id],
                ["Owner type", selected.ownerType],
                ["User ID", selected.userId],
                ["Guest ID", selected.anonymousId],
                ["Cover ID", selected.coverId],
                ["Template", selected.templateId],
                ["Created", formatDate(selected.createdAt)],
                ["Student", selected.coverData?.studentName],
                ["Institution", selected.coverData?.institutionName],
                ["Course", selected.coverData?.courseName],
                ["Course code", selected.coverData?.courseCode],
                ["Exam", selected.coverData?.examTitle],
              ].map(([label, value]) =>
                value ? (
                  <div key={label}>
                    <dt className="text-gray-400">{label}</dt>
                    <dd className="mt-0.5 font-medium break-all text-gray-900 dark:text-gray-100">
                      {value}
                    </dd>
                  </div>
                ) : null,
              )}
            </dl>
          </div>
        </div>
      )}
    </>
  );
}

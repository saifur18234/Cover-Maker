"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Eye, Info, Loader2, Search, X } from "lucide-react";
import AdminPagination from "@/components/admin/AdminPagination";
import {
  formatDate,
  inputClass,
  statusBadgeClass,
} from "@/components/admin/admin-utils";

type AdminUser = {
  id: string;
  name: string | null;
  email: string | null;
  emailVerified: boolean;
  image: string | null;
  role: string;
  createdAt?: string | null;
  updatedAt?: string | null;
};

async function fetchUsers(page: number, search: string) {
  const params = new URLSearchParams({ page: String(page), limit: "10" });
  if (search) params.set("search", search);

  const response = await fetch(`/api/admin/users?${params.toString()}`);
  const data = (await response.json().catch(() => null)) as {
    items?: AdminUser[];
    pagination?: { total: number; totalPages: number };
    error?: string;
  } | null;

  if (!response.ok) {
    throw new Error(data?.error || "Users could not be loaded.");
  }

  return {
    items: data?.items ?? [],
    total: data?.pagination?.total ?? 0,
    totalPages: data?.pagination?.totalPages ?? 1,
  };
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<AdminUser | null>(null);

  const load = useCallback(async (nextPage: number, nextSearch: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchUsers(nextPage, nextSearch);
      setUsers(result.items);
      setTotal(result.total);
      setTotalPages(result.totalPages);
    } catch (err) {
      console.error("Admin users load error:", err);
      setError(
        err instanceof Error ? err.message : "Users could not be loaded.",
      );
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchUsers(page, search)
      .then((result) => {
        if (cancelled) return;
        setUsers(result.items);
        setTotal(result.total);
        setTotalPages(result.totalPages);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        console.error("Admin users load error:", err);
        setError(
          err instanceof Error ? err.message : "Users could not be loaded.",
        );
        setUsers([]);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [page, search]);

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  return (
    <>
      <header>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Users</h1>
        <p className="mt-1 text-gray-500 dark:text-gray-400">
          Registered accounts. Roles are managed outside this dashboard and
          cannot be changed here.
        </p>
      </header>

      <form
        onSubmit={handleSearch}
        className="mt-6 flex max-w-md items-center gap-2"
      >
        <div className="relative flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-gray-400"
          />
          <input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search by name or email…"
            className={`${inputClass} w-full pl-9`}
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

      {error && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-100 bg-red-50 dark:bg-red-950 px-5 py-4 text-sm text-red-700 dark:text-red-300">
          <p className="flex items-start gap-2">
            <Info size={18} className="mt-0.5 shrink-0" />
            {error}
          </p>
          <button
            type="button"
            onClick={() => void load(page, search)}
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
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 text-xs tracking-wide text-gray-400 uppercase">
                <th className="px-6 py-4 font-semibold">Name</th>
                <th className="px-6 py-4 font-semibold">Email</th>
                <th className="px-6 py-4 font-semibold">Role</th>
                <th className="px-6 py-4 font-semibold">Joined</th>
                <th className="px-6 py-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                    <Loader2 size={18} className="mr-2 inline animate-spin" />
                    Loading users…
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                    {error
                      ? "Users could not be loaded."
                      : "No users found."}
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-gray-50 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-100">
                      {user.name || "Unnamed user"}
                    </td>
                    <td className="max-w-[240px] truncate px-6 py-4 text-gray-600 dark:text-gray-400">
                      {user.email || "—"}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusBadgeClass(user.role)}`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-400">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        type="button"
                        onClick={() => setSelected(user)}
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
          aria-label="User details"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label="Close user details"
            onClick={() => setSelected(null)}
            className="absolute inset-0 bg-black/40"
          />
          <div className="relative w-full max-w-md rounded-2xl bg-white dark:bg-gray-900 p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">User Details</h2>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="rounded-lg p-1.5 text-gray-500 dark:text-gray-400 transition hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <X size={18} />
              </button>
            </div>
            <dl className="mt-5 space-y-3 text-sm">
              {[
                ["Name", selected.name || "Unnamed user"],
                ["Email", selected.email || "—"],
                ["Role", selected.role],
                ["Email verified", selected.emailVerified ? "Yes" : "No"],
                ["Joined", formatDate(selected.createdAt)],
                ["Last updated", formatDate(selected.updatedAt)],
                ["User ID", selected.id],
              ].map(([label, value]) => (
                <div key={label} className="flex gap-3">
                  <dt className="w-32 shrink-0 text-gray-400">{label}</dt>
                  <dd className="min-w-0 font-medium break-all text-gray-900 dark:text-gray-100">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-xs text-gray-400">
              Authentication secrets and password data are never shown here.
            </p>
          </div>
        </div>
      )}
    </>
  );
}

"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  FileText,
  History,
  Info,
  Layers,
  Loader2,
  Trash2,
  Users,
} from "lucide-react";
import AdminStatCard from "@/components/admin/AdminStatCard";
import { formatDate, shortId } from "@/components/admin/admin-utils";

type AdminStats = {
  users: { total: number };
  covers: { total: number; active: number; archived: number };
  generations: { total: number };
  deletionRequests: { pending: number; total: number };
  templates: { active: number };
};

type RecentUser = {
  id: string;
  name: string | null;
  email: string | null;
  role?: string;
  createdAt?: string | null;
};

type RecentGeneration = {
  _id: string;
  templateId?: string;
  createdAt?: string;
  coverData?: { courseName?: string; studentName?: string };
};

type RecentDeleteRequest = {
  _id: string;
  status?: string;
  coverId?: string | null;
  generationId?: string | null;
  createdAt?: string;
};

type OverviewData = {
  stats: AdminStats;
  recentUsers: RecentUser[];
  recentGenerations: RecentGeneration[];
  recentDeleteRequests: RecentDeleteRequest[];
};

async function fetchOverview(): Promise<OverviewData> {
  const [statsRes, usersRes, gensRes, delsRes] = await Promise.all([
    fetch("/api/admin/stats"),
    fetch("/api/admin/users?limit=5&page=1"),
    fetch("/api/admin/generations?limit=5&page=1"),
    fetch("/api/admin/delete-requests?limit=5&page=1"),
  ]);

  const [statsJson, usersJson, gensJson, delsJson] = await Promise.all([
    statsRes.json().catch(() => null),
    usersRes.json().catch(() => null),
    gensRes.json().catch(() => null),
    delsRes.json().catch(() => null),
  ]);

  if (!statsRes.ok) {
    throw new Error(
      (statsJson as { error?: string } | null)?.error ||
        "Admin statistics could not be loaded.",
    );
  }

  return {
    stats: (statsJson as { stats: AdminStats }).stats,
    recentUsers: usersRes.ok
      ? ((usersJson as { items?: RecentUser[] } | null)?.items ?? [])
      : [],
    recentGenerations: gensRes.ok
      ? ((gensJson as { items?: RecentGeneration[] } | null)?.items ?? [])
      : [],
    recentDeleteRequests: delsRes.ok
      ? ((delsJson as { items?: RecentDeleteRequest[] } | null)?.items ?? [])
      : [],
  };
}

function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
      <div className="h-4 w-24 animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
      <div className="mt-5 h-9 w-16 animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
      <div className="mt-3 h-4 w-32 animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
    </div>
  );
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await fetchOverview());
    } catch (err) {
      console.error("Admin overview load error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Admin statistics could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchOverview()
      .then((overview) => {
        if (cancelled) return;
        setData(overview);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        console.error("Admin overview load error:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Admin statistics could not be loaded.",
        );
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = data?.stats;

  return (
    <>
      <header>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Admin Overview</h1>
        <p className="mt-1 text-gray-500 dark:text-gray-400">
          Platform-wide statistics and recent activity.
        </p>
      </header>

      {error && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-100 bg-red-50 dark:bg-red-950 px-5 py-4 text-sm text-red-700 dark:text-red-300">
          <p className="flex items-start gap-2">
            <Info size={18} className="mt-0.5 shrink-0" />
            {error}
          </p>
          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-white dark:bg-gray-900 px-3 py-2 font-semibold text-red-700 dark:text-red-300 shadow-sm transition hover:bg-red-100 disabled:opacity-60"
          >
            {loading && <Loader2 size={15} className="animate-spin" />}
            Retry
          </button>
        </div>
      )}

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {loading && !stats ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : stats ? (
          <>
            <AdminStatCard
              title="Total Users"
              value={stats.users.total}
              icon={Users}
              href="/admin/users"
            />
            <AdminStatCard
              title="Total Covers"
              value={stats.covers.total}
              subtext={`${stats.covers.active} active · ${stats.covers.archived} archived`}
              icon={FileText}
              href="/admin/covers"
            />
            <AdminStatCard
              title="Total Generations"
              value={stats.generations.total}
              icon={History}
              iconClassName="text-blue-600"
              href="/admin/generations"
            />
            <AdminStatCard
              title="Pending Deletion Requests"
              value={stats.deletionRequests.pending}
              subtext={`${stats.deletionRequests.total} requests overall`}
              icon={Trash2}
              iconClassName="text-red-500 dark:text-red-400"
              href="/admin/delete-requests"
            />
          </>
        ) : null}
      </div>

      {stats && (
        <div className="mt-5 flex flex-wrap items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
          <span className="inline-flex items-center gap-1.5">
            <Layers size={15} className="text-emerald-700" />
            {stats.templates.active} active template record
            {stats.templates.active === 1 ? "" : "s"} in the database (static
            defaults serve until records are created).
          </span>
          <Link
            href="/admin/templates"
            className="font-semibold text-emerald-700 hover:underline"
          >
            Manage templates
          </Link>
        </div>
      )}

      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        <section className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-gray-900 dark:text-gray-100">Recent Users</h2>
            <Link
              href="/admin/users"
              className="text-sm font-semibold text-emerald-700 hover:underline"
            >
              View all
            </Link>
          </div>
          {loading && !data ? (
            <p className="mt-5 flex items-center gap-2 text-sm text-gray-400">
              <Loader2 size={15} className="animate-spin" /> Loading…
            </p>
          ) : data && data.recentUsers.length > 0 ? (
            <ul className="mt-5 space-y-3 text-sm">
              {data.recentUsers.map((user) => (
                <li key={user.id} className="min-w-0">
                  <p className="truncate font-medium text-gray-900 dark:text-gray-100">
                    {user.name || "Unnamed user"}
                  </p>
                  <p className="truncate text-gray-400">
                    {user.email} · joined {formatDate(user.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 text-sm text-gray-400">No users yet.</p>
          )}
        </section>

        <section className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-gray-900 dark:text-gray-100">Recent Generations</h2>
            <Link
              href="/admin/generations"
              className="text-sm font-semibold text-emerald-700 hover:underline"
            >
              View all
            </Link>
          </div>
          {loading && !data ? (
            <p className="mt-5 flex items-center gap-2 text-sm text-gray-400">
              <Loader2 size={15} className="animate-spin" /> Loading…
            </p>
          ) : data && data.recentGenerations.length > 0 ? (
            <ul className="mt-5 space-y-3 text-sm">
              {data.recentGenerations.map((generation) => (
                <li key={generation._id} className="min-w-0">
                  <p className="truncate font-medium text-gray-900 dark:text-gray-100">
                    {generation.coverData?.courseName || "Cover page"}
                    {generation.coverData?.studentName
                      ? ` — ${generation.coverData.studentName}`
                      : ""}
                  </p>
                  <p className="capitalize text-gray-400">
                    {generation.templateId ?? ""} template ·{" "}
                    {formatDate(generation.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 text-sm text-gray-400">No generations yet.</p>
          )}
        </section>

        <section className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-gray-900 dark:text-gray-100">Recent Deletion Requests</h2>
            <Link
              href="/admin/delete-requests"
              className="text-sm font-semibold text-emerald-700 hover:underline"
            >
              Review
            </Link>
          </div>
          {loading && !data ? (
            <p className="mt-5 flex items-center gap-2 text-sm text-gray-400">
              <Loader2 size={15} className="animate-spin" /> Loading…
            </p>
          ) : data && data.recentDeleteRequests.length > 0 ? (
            <ul className="mt-5 space-y-3 text-sm">
              {data.recentDeleteRequests.map((request) => (
                <li key={request._id} className="min-w-0">
                  <p className="truncate font-medium text-gray-900 dark:text-gray-100">
                    {request.coverId ? "Cover" : "Generation"} ·{" "}
                    {shortId(request.coverId || request.generationId)}
                  </p>
                  <p className="capitalize text-gray-400">
                    {request.status ?? ""} · {formatDate(request.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 text-sm text-gray-400">
              No deletion requests yet.
            </p>
          )}
        </section>
      </div>
    </>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CalendarDays,
  FileText,
  History,
  Info,
  Mail,
  MailCheck,
  Plus,
  UserRound,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import StudentInfoSection from "@/components/student/StudentInfoSection";

function formatDate(value: string | Date | undefined): string {
  if (!value) return "Not available";
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not available"
    : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

type DashboardStats = {
  covers: { totalActive: number; totalArchived: number };
  generations: { total: number };
  deletionRequests: { pending: number; total: number };
  recentCovers: Array<{
    _id: string;
    courseName?: string;
    examTitle?: string;
    templateId?: string;
    createdAt?: string | Date;
  }>;
  recentGenerations: Array<{
    _id: string;
    templateId?: string;
    createdAt?: string | Date;
    coverData?: { courseName?: string; studentName?: string };
  }>;
};

export default function DashboardPage() {
  const { data: session } = useSession();
  const user = session?.user;
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [statsFailed, setStatsFailed] = useState(false);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    fetch("/api/dashboard/stats")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { stats?: DashboardStats } | null) => {
        if (cancelled) return;
        if (data?.stats) {
          setStats(data.stats);
        } else {
          setStatsFailed(true);
        }
      })
      .catch(() => {
        if (!cancelled) setStatsFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  if (!user) return null; // DashboardShell shows the loading state / redirects.

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Dashboard</h1>
          <p className="mt-1 text-gray-500 dark:text-gray-400">স্বাগতম, {user.name}!</p>
        </div>

        <Link
          href="/create"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-white font-medium transition hover:bg-emerald-800"
        >
          <Plus size={19} />
          Create Cover
        </Link>
      </header>

      {statsFailed && (
        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 dark:bg-emerald-950 px-5 py-4 text-sm text-emerald-900 dark:text-emerald-100">
          <Info size={18} className="mt-0.5 shrink-0" />
          <p>
            Statistics could not be loaded right now. You can still create and
            download cover PDFs.
          </p>
        </div>
      )}

      {stats && stats.deletionRequests.pending > 0 && (
        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-amber-100 dark:border-amber-800 bg-amber-50 dark:bg-amber-950 px-5 py-4 text-sm text-amber-900 dark:text-amber-100">
          <Info size={18} className="mt-0.5 shrink-0" />
          <p>
            {stats.deletionRequests.pending} deletion request
            {stats.deletionRequests.pending === 1 ? " is" : "s are"} pending
            admin review. The requested items are hidden from your lists until
            a decision is made.
          </p>
        </div>
      )}

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/dashboard/covers"
          className="group rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm transition hover:border-emerald-200 hover:shadow"
        >
          <div className="flex items-center justify-between">
            <p className="text-gray-500 dark:text-gray-400">Saved Covers</p>
            <FileText className="text-emerald-700" />
          </div>
          <h2 className="mt-5 text-3xl font-bold">
            {stats ? stats.covers.totalActive : "—"}
          </h2>
          <p className="mt-2 text-sm text-gray-400 group-hover:text-emerald-700">
            View your saved cover pages
          </p>
        </Link>

        <Link
          href="/dashboard/history"
          className="group rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm transition hover:border-emerald-200 hover:shadow"
        >
          <div className="flex items-center justify-between">
            <p className="text-gray-500 dark:text-gray-400">Generated Covers</p>
            <History className="text-blue-600" />
          </div>
          <h2 className="mt-5 text-3xl font-bold">
            {stats ? stats.generations.total : "—"}
          </h2>
          <p className="mt-2 text-sm text-gray-400 group-hover:text-emerald-700">
            View your generation history
          </p>
        </Link>

        <div className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <p className="text-gray-500 dark:text-gray-400">Account</p>
            <UserRound className="text-purple-600" />
          </div>
          <h2 className="mt-5 text-xl font-bold">Active</h2>
          <p className="mt-2 text-sm text-gray-400">Your account status</p>
        </div>
      </div>

      <StudentInfoSection />

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        {/* Account information (real session data) */}
        <section className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">Account Information</h2>
          <dl className="mt-5 space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <UserRound size={18} className="shrink-0 text-gray-400" />
              <dt className="w-28 shrink-0 text-gray-500 dark:text-gray-400">Name</dt>
              <dd className="truncate font-medium text-gray-900 dark:text-gray-100">{user.name}</dd>
            </div>
            <div className="flex items-center gap-3">
              <Mail size={18} className="shrink-0 text-gray-400" />
              <dt className="w-28 shrink-0 text-gray-500 dark:text-gray-400">Email</dt>
              <dd className="truncate font-medium text-gray-900 dark:text-gray-100">{user.email}</dd>
            </div>
            <div className="flex items-center gap-3">
              <MailCheck size={18} className="shrink-0 text-gray-400" />
              <dt className="w-28 shrink-0 text-gray-500 dark:text-gray-400">Email verified</dt>
              <dd className="font-medium text-gray-900 dark:text-gray-100">
                {user.emailVerified ? "Yes" : "No"}
              </dd>
            </div>
            <div className="flex items-center gap-3">
              <CalendarDays size={18} className="shrink-0 text-gray-400" />
              <dt className="w-28 shrink-0 text-gray-500 dark:text-gray-400">Member since</dt>
              <dd className="font-medium text-gray-900 dark:text-gray-100">{formatDate(user.createdAt)}</dd>
            </div>
          </dl>
          <Link
            href="/dashboard/profile"
            className="mt-6 inline-block text-sm font-semibold text-emerald-700 hover:underline"
          >
            View profile
          </Link>
        </section>

        {/* Recent activity */}
        <section className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">Recent Activity</h2>
          {stats && stats.recentGenerations.length > 0 ? (
            <ul className="mt-5 space-y-4 text-sm">
              {stats.recentGenerations.map((generation) => (
                <li key={generation._id} className="flex items-start gap-3">
                  <History size={17} className="mt-0.5 shrink-0 text-blue-600" />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-gray-900 dark:text-gray-100">
                      {generation.coverData?.courseName || "Cover page"}
                      {generation.coverData?.studentName
                        ? ` — ${generation.coverData.studentName}`
                        : ""}
                    </p>
                    <p className="mt-0.5 capitalize text-gray-400">
                      {generation.templateId ?? ""} template ·{" "}
                      {formatDate(generation.createdAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="py-10 text-center">
              <FileText className="mx-auto h-12 w-12 text-gray-300" />
              <p className="mt-4 font-medium text-gray-700 dark:text-gray-300">No activity yet</p>
              <p className="mt-2 text-sm text-gray-400">
                Create your first cover page to see your activity here.
              </p>
              <Link
                href="/create"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:underline"
              >
                Create Cover <Plus size={17} />
              </Link>
            </div>
          )}
        </section>
      </div>
    </>
  );
}

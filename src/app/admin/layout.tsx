import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { ApiError } from "@/lib/http";
import { requireAdmin, type SessionUser } from "@/lib/owner";
import AdminShell from "@/components/admin/AdminShell";

/**
 * Server-side authorization for every /admin/* route:
 * - no valid session        -> redirect to /sign-in
 * - signed in, not an admin -> unauthorized page (no admin UI rendered)
 * - admin (DB role check)   -> admin shell
 *
 * Individual pages additionally only receive data through the
 * role-checked /api/admin/* endpoints.
 */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  let user: SessionUser;

  try {
    user = await requireAdmin();
  } catch (error) {
    const status = error instanceof ApiError ? error.status : 500;
    if (status === 401) redirect("/sign-in");
    if (status === 403) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-800/60 p-5">
          <div className="w-full max-w-md rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-8 text-center shadow-sm">
            <ShieldAlert className="mx-auto h-12 w-12 text-red-500 dark:text-red-400" />
            <h1 className="mt-4 text-xl font-bold text-gray-900 dark:text-gray-100">
              Unauthorized
            </h1>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              This area is restricted to administrators. If you believe you
              should have access, contact the CoverMaker administrator.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
              >
                Go to your dashboard
              </Link>
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 dark:border-gray-700 px-5 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300 transition hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                Back to home
              </Link>
            </div>
          </div>
        </main>
      );
    }
    throw error;
  }

  return (
    <AdminShell
      user={{ name: user.name, email: user.email, image: user.image }}
    >
      {children}
    </AdminShell>
  );
}

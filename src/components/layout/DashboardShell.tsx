"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, Menu, X } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import DashboardSidebar from "./DashboardSidebar";
import Navbar from "./Navbar";

/**
 * Auth guard + responsive layout for every /dashboard/* page.
 * The global Navbar sits on top; below it: fixed sidebar on desktop,
 * slide-over drawer on mobile. Rendered once here — dashboard pages
 * themselves never render a Navbar, so there are no duplicates.
 */
export default function DashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/sign-in");
    }
  }, [isPending, session, router]);

  if (isPending || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-800/60">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-700" aria-label="Loading" />
      </div>
    );
  }

  const { user } = session;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-800/60">
      <Navbar />
      <div className="flex">
        {/* Desktop sidebar (offset below the sticky Navbar) */}
        <aside className="sticky top-[73px] hidden h-[calc(100vh-73px)] w-64 shrink-0 border-r border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 md:block">
          <DashboardSidebar
            user={user}
            role={(user as { role?: string }).role}
          />
        </aside>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <button
              type="button"
              aria-label="Close dashboard menu"
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-black/40"
            />
            <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-white dark:bg-gray-900 shadow-xl">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close dashboard menu"
                className="absolute right-3 top-3 rounded-lg border border-gray-200 dark:border-gray-700 p-1.5 text-gray-600 dark:text-gray-400"
              >
                <X size={18} />
              </button>
              <DashboardSidebar
              user={user}
              role={(user as { role?: string }).role}
              onNavigate={() => setMobileOpen(false)}
            />
            </aside>
          </div>
        )}

        <div className="min-w-0 flex-1">
          {/* Mobile top bar */}
          <header className="sticky top-[73px] z-30 flex items-center justify-between border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 px-5 py-3 md:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-expanded={mobileOpen}
              aria-label="Open dashboard menu"
              className="rounded-lg border border-gray-200 dark:border-gray-700 p-2 text-gray-700 dark:text-gray-300"
            >
              <Menu size={20} />
            </button>
            <Link href="/" className="text-lg font-bold text-emerald-700">
              CoverMaker
            </Link>
            <span className="w-9" aria-hidden="true" />
          </header>

          <main className="p-5 sm:p-6 md:p-10">{children}</main>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState, type ReactNode } from "react";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";

type AdminShellProps = {
  user: { name?: string | null; email: string; image?: string | null };
  children: ReactNode;
};

/**
 * Responsive admin frame: fixed sidebar on desktop, slide-over drawer on
 * mobile. Authorization is enforced server-side in the admin layout;
 * this component only renders chrome for already-verified admins.
 */
export default function AdminShell({ user, children }: AdminShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-800/60">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 md:block">
        <AdminSidebar user={user} />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="Close admin navigation"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-black/40"
          />
          <div className="absolute inset-y-0 left-0 w-64 overflow-y-auto bg-white dark:bg-gray-900 shadow-xl">
            <AdminSidebar user={user} onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <AdminHeader onMenuClick={() => setMobileOpen(true)} />
        <main className="p-5 sm:p-6 md:p-10">{children}</main>
      </div>
    </div>
  );
}

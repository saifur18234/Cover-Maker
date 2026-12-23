"use client";

import Link from "next/link";
import { Menu, Shield } from "lucide-react";

/** Mobile-only top bar for the admin section (sidebar is hidden on small screens). */
export default function AdminHeader({
  onMenuClick,
}: {
  onMenuClick: () => void;
}) {
  return (
    <header className="sticky top-0 z-40 flex items-center justify-between border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 px-5 py-3 md:hidden">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open admin navigation"
        className="inline-flex items-center justify-center rounded-lg p-2 text-gray-700 dark:text-gray-300 transition hover:bg-gray-50 dark:hover:bg-gray-800"
      >
        <Menu size={20} />
      </button>
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-lg font-bold text-emerald-700">
        <Shield size={17} />
        CoverMaker Admin
      </Link>
      <span className="w-9" aria-hidden="true" />
    </header>
  );
}

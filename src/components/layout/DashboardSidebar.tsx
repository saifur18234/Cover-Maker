"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FileText,
  History,
  LayoutDashboard,
  Loader2,
  LogOut,
  Shield,
  UserRound,
} from "lucide-react";
import { handleSignOut } from "@/lib/sign-out";
import UserAvatar from "./UserAvatar";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/covers", label: "My Covers", icon: FileText, exact: false },
  { href: "/dashboard/history", label: "Generation History", icon: History, exact: false },
  { href: "/dashboard/profile", label: "Profile", icon: UserRound, exact: false },
];

type DashboardSidebarProps = {
  user: { name: string; email: string; image?: string | null };
  /** Session role; the Admin link is only rendered for role="admin". */
  role?: string | null;
  /** Called when a nav link is clicked (used to close the mobile drawer). */
  onNavigate?: () => void;
};

export default function DashboardSidebar({ user, role, onNavigate }: DashboardSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [loggingOut, setLoggingOut] = useState(false);

  const onSignOut = async () => {
    setLoggingOut(true);
    const ok = await handleSignOut(router);
    if (!ok) setLoggingOut(false);
  };

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="flex h-full flex-col p-6">
      <Link href="/" className="text-2xl font-bold text-emerald-700" onClick={onNavigate}>
        Cover<span className="text-gray-900 dark:text-gray-100">Maker</span>
      </Link>

      <div className="mt-8 flex items-center gap-3 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/60 px-4 py-3">
        <UserAvatar user={user} className="h-10 w-10" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-gray-900 dark:text-gray-100">{user.name}</p>
          <p className="truncate text-xs text-gray-500 dark:text-gray-400">{user.email}</p>
        </div>
      </div>

      <nav aria-label="Dashboard navigation" className="mt-8 space-y-2">
        {navItems.map(({ href, label, icon: Icon, exact }) => (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={isActive(href, exact) ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 font-medium transition ${
              isActive(href, exact)
                ? "bg-emerald-50 dark:bg-emerald-950 text-emerald-700"
                : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-emerald-700"
            }`}
          >
            <Icon size={20} />
            {label}
          </Link>
        ))}
      </nav>

      {role === "admin" && (
        <Link
          href="/admin"
          onClick={onNavigate}
          className="mt-2 flex items-center gap-3 rounded-xl px-4 py-3 font-medium text-purple-700 transition hover:bg-purple-50"
        >
          <Shield size={20} />
          Admin Dashboard
        </Link>
      )}

      <button
        type="button"
        onClick={onSignOut}
        disabled={loggingOut}
        className="mt-auto flex items-center gap-3 rounded-xl px-4 py-3 text-red-600 dark:text-red-400 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loggingOut ? <Loader2 size={20} className="animate-spin" /> : <LogOut size={20} />}
        Logout
      </button>
    </div>
  );
}

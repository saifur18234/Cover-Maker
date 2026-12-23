"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FileText,
  History,
  Home,
  Layers,
  LayoutDashboard,
  Loader2,
  LogOut,
  MessageSquareQuote,
  Shield,
  Trash2,
  Users,
} from "lucide-react";
import { handleSignOut } from "@/lib/sign-out";
import UserAvatar from "@/components/layout/UserAvatar";

const navItems = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/users", label: "Users", icon: Users, exact: false },
  { href: "/admin/covers", label: "Covers", icon: FileText, exact: false },
  { href: "/admin/generations", label: "Generations", icon: History, exact: false },
  {
    href: "/admin/delete-requests",
    label: "Deletion Requests",
    icon: Trash2,
    exact: false,
  },
  { href: "/admin/templates", label: "Templates", icon: Layers, exact: false },
  {
    href: "/admin/feedback",
    label: "Feedback",
    icon: MessageSquareQuote,
    exact: false,
  },
];

type AdminSidebarProps = {
  user: { name?: string | null; email: string; image?: string | null };
  /** Called when a nav link is clicked (used to close the mobile drawer). */
  onNavigate?: () => void;
};

export default function AdminSidebar({ user, onNavigate }: AdminSidebarProps) {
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

      <div className="mt-3 inline-flex items-center gap-1.5 self-start rounded-full bg-purple-50 dark:bg-purple-950 px-2.5 py-1 text-xs font-semibold text-purple-700">
        <Shield size={13} />
        Admin
      </div>

      <div className="mt-6 flex items-center gap-3 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/60 px-4 py-3">
        <UserAvatar user={user} className="h-10 w-10" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-gray-900 dark:text-gray-100">
            {user.name ?? "Admin"}
          </p>
          <p className="truncate text-xs text-gray-500 dark:text-gray-400">{user.email}</p>
        </div>
      </div>

      <nav aria-label="Admin navigation" className="mt-8 space-y-2">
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

      <Link
        href="/dashboard"
        onClick={onNavigate}
        className="mt-2 flex items-center gap-3 rounded-xl px-4 py-3 font-medium text-gray-600 dark:text-gray-400 transition hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-emerald-700"
      >
        <Home size={20} />
        Back to Dashboard
      </Link>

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

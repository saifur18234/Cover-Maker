"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  FileText,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  UserRound,
  X,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { handleSignOut } from "@/lib/sign-out";
import UserAvatar from "./UserAvatar";
import ThemeToggle from "./ThemeToggle";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/#templates", label: "Templates" },
  { href: "/create", label: "Create Cover" },
  { href: "/feedback", label: "Feedback" },
];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const user = session?.user;

  // Close the avatar dropdown on outside click / Escape.
  useEffect(() => {
    if (!menuOpen) return;

    const onPointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const onSignOut = async () => {
    setMenuOpen(false);
    setLoggingOut(true);
    const ok = await handleSignOut(router);
    if (!ok) setLoggingOut(false);
  };

  // Close menus after following a link inside them (route change cleanup).
  const closeMenusOnNavigate = (event: React.MouseEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest("a")) {
      setMobileOpen(false);
      setMenuOpen(false);
    }
  };

  const linkClass = (href: string) => {
    const isActive =
      href === "/"
        ? pathname === "/"
        : href.startsWith("/create") && pathname === "/create";
    return `text-sm font-medium transition hover:text-emerald-700 ${
      isActive ? "text-emerald-700" : "text-gray-600 dark:text-gray-400"
    }`;
  };

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
        <Link href="/" className="flex items-center gap-2" aria-label="CoverMaker home">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white">
            <FileText size={22} />
          </div>
          <div>
            <span className="block text-lg font-bold tracking-tight">
              Cover<span className="text-emerald-700">Maker</span>
            </span>
            <span className="block text-[10px] tracking-wider text-gray-500 dark:text-gray-400">
              ACADEMIC COVER GENERATOR
            </span>
          </div>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link key={link.label} href={link.href} className={linkClass(link.href)}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          {isPending ? (
            <span
              aria-hidden="true"
              className="hidden h-9 w-24 animate-pulse rounded-lg bg-gray-100 dark:bg-gray-800 sm:block"
            />
          ) : user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-label={`Account menu for ${user.name}`}
                className="flex items-center gap-1.5 rounded-full p-1 transition hover:bg-gray-100 dark:hover:bg-gray-700 focus-visible:outline-2 focus-visible:outline-emerald-600"
              >
                <UserAvatar user={user} />
                <ChevronDown
                  size={16}
                  className={`text-gray-500 dark:text-gray-400 transition-transform ${menuOpen ? "rotate-180" : ""}`}
                />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  aria-label="Account"
                  onClick={closeMenusOnNavigate}
                  className="absolute right-0 top-full mt-2 w-56 overflow-hidden rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 py-2 shadow-xl"
                >
                  <div className="border-b border-gray-100 dark:border-gray-800 px-4 py-3">
                    <p className="truncate text-sm font-semibold text-gray-900 dark:text-gray-100">{user.name}</p>
                    <p className="truncate text-xs text-gray-500 dark:text-gray-400">{user.email}</p>
                  </div>
                  <Link
                    href="/dashboard"
                    role="menuitem"
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 transition hover:bg-emerald-50 dark:hover:bg-emerald-900 hover:text-emerald-700"
                  >
                    <LayoutDashboard size={17} /> Dashboard
                  </Link>
                  <Link
                    href="/dashboard/profile"
                    role="menuitem"
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 transition hover:bg-emerald-50 dark:hover:bg-emerald-900 hover:text-emerald-700"
                  >
                    <UserRound size={17} /> My Profile
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={onSignOut}
                    disabled={loggingOut}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-red-600 dark:text-red-400 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loggingOut ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : (
                      <LogOut size={17} />
                    )}
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="hidden text-sm font-semibold text-gray-700 dark:text-gray-300 transition hover:text-emerald-700 sm:block"
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className="hidden rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 sm:block"
              >
                Sign Up
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="rounded-lg border border-gray-200 dark:border-gray-700 p-2 md:hidden"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          onClick={closeMenusOnNavigate}
          className="border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 px-5 py-4 md:hidden"
        >
          <div className="space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 transition hover:bg-emerald-50 dark:hover:bg-emerald-900 hover:text-emerald-700"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {!isPending &&
            (user ? (
              <div className="mt-3 space-y-1 border-t border-gray-100 dark:border-gray-800 pt-3">
                <Link
                  href="/dashboard"
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-emerald-50 dark:hover:bg-emerald-900 hover:text-emerald-700"
                >
                  <LayoutDashboard size={17} /> Dashboard
                </Link>
                <Link
                  href="/dashboard/profile"
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-emerald-50 dark:hover:bg-emerald-900 hover:text-emerald-700"
                >
                  <UserRound size={17} /> My Profile
                </Link>
                <button
                  type="button"
                  onClick={onSignOut}
                  disabled={loggingOut}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 disabled:opacity-60"
                >
                  {loggingOut ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <LogOut size={17} />
                  )}
                  Logout
                </button>
              </div>
            ) : (
              <div className="mt-3 flex gap-3 border-t border-gray-100 dark:border-gray-800 pt-4">
                <Link
                  href="/sign-in"
                  className="flex-1 rounded-lg border border-gray-200 dark:border-gray-700 px-4 py-2.5 text-center text-sm font-semibold text-gray-700 dark:text-gray-300"
                >
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  className="flex-1 rounded-lg bg-emerald-700 px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Sign Up
                </Link>
              </div>
            ))}
        </nav>
      )}
    </header>
  );
}

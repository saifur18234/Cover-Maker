"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const STORAGE_KEY = "covermaker-theme";

/**
 * Light/dark toggle. The initial `<html class="dark">` state is applied
 * before first paint by the inline script in the root layout (reading
 * localStorage, falling back to the OS preference), so there is no theme
 * flash. The icon itself renders only after mount to avoid hydration
 * mismatch.
 */
export default function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setDark(document.documentElement.classList.contains("dark"));
      setMounted(true);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
    } catch {
      // Storage unavailable (private mode) — theme still applies this visit.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 transition hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-emerald-700 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800 dark:hover:text-emerald-400"
    >
      {mounted ? (
        dark ? (
          <Sun size={19} />
        ) : (
          <Moon size={19} />
        )
      ) : (
        <span className="h-[19px] w-[19px]" aria-hidden="true" />
      )}
    </button>
  );
}

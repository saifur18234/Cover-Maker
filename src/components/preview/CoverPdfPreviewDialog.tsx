"use client";

import { useEffect, useState } from "react";
import { Download, Info, Loader2, X } from "lucide-react";
import {
  buildCoverPDFBlob,
  mapCoverRecordToPdfData,
  type CoverRecordLike,
} from "./CoverPDF";

export type CoverPdfSource = CoverRecordLike & {
  logoUrl?: string | null;
  templateId?: string | null;
};

type CoverPdfPreviewDialogProps = {
  /** Saved cover to preview. Mount only while a cover is selected. */
  cover: CoverPdfSource;
  onClose: () => void;
};

const DEFAULT_LOGO = "/images/brajalal-college-logo.png";

function blobToDataUrl(blob: Blob): Promise<string | null> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () =>
      resolve(typeof reader.result === "string" ? reader.result : null);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(blob);
  });
}

/**
 * Fetches an image as a data URL with a hard timeout. The logo is loaded
 * here instead of letting react-pdf fetch remote URLs itself: a slow,
 * hanging, or CORS-blocked remote logo must never stall or fail the
 * whole PDF render — on any failure the caller falls back gracefully.
 */
async function fetchImageAsDataUrl(
  url: string,
  timeoutMs = 8000,
): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) return null;
    return await blobToDataUrl(await response.blob());
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Resolves the logo the same way the Create Cover page does: a stored
 * http(s) logoUrl wins; otherwise the classic template falls back to the
 * default public logo, and other templates render without a logo. Every
 * image is converted to a data URL first (see fetchImageAsDataUrl).
 */
async function resolveLogo(cover: CoverPdfSource): Promise<string | null> {
  // The Minimalist template is entirely text-based — never show a logo.
  if (cover.templateId === "minimalist") return null;
  if (cover.logoUrl && /^https?:\/\//i.test(cover.logoUrl)) {
    const dataUrl = await fetchImageAsDataUrl(cover.logoUrl);
    if (dataUrl) return dataUrl;
    // Unreachable/CORS-blocked stored logo: fall through to the default
    // for classic instead of failing the whole preview.
    if (cover.templateId !== "classic") return null;
  } else if (cover.templateId !== "classic") {
    return null;
  }

  return fetchImageAsDataUrl(DEFAULT_LOGO);
}

/**
 * Full A4 PDF preview + download for a saved cover, generated on the
 * client from the stored form data via the existing CoverDocument.
 * Nothing is persisted — the PDF exists only as a temporary blob URL.
 * Used by both the Admin Covers details view and My Covers; callers pass
 * only covers already fetched through ownership-checked APIs.
 */
export default function CoverPdfPreviewDialog({
  cover,
  onClose,
}: CoverPdfPreviewDialogProps) {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Runs once per mount (parents mount this dialog per selected cover);
  // every setState happens in async callbacks, never synchronously here.
  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;

    (async () => {
      try {
        const logo = await resolveLogo(cover);
        const blob = await buildCoverPDFBlob(
          mapCoverRecordToPdfData(cover),
          logo,
          cover.templateId || "classic",
        );
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setPdfUrl(objectUrl);
      } catch (err) {
        if (cancelled) return;
        console.error("Cover PDF preview error:", err);
        setError("The PDF preview could not be generated.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cover PDF preview"
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Close PDF preview"
        onClick={onClose}
        className="absolute inset-0 bg-black/50"
      />
      <div className="relative flex h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white dark:bg-gray-900 shadow-xl">
        <div className="flex items-center justify-between gap-3 border-b border-gray-100 dark:border-gray-800 px-5 py-4">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold text-gray-900 dark:text-gray-100">
              Cover PDF Preview
            </h2>
            <p className="text-sm capitalize text-gray-400">
              {cover.templateId || "classic"} template · A4
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-gray-500 dark:text-gray-400 transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <X size={20} />
          </button>
        </div>

        <div className="min-h-0 flex-1 bg-gray-100 dark:bg-gray-800">
          {loading ? (
            <div className="flex h-full items-center justify-center gap-3 text-sm text-gray-500 dark:text-gray-400">
              <Loader2 size={20} className="animate-spin" />
              Generating preview…
            </div>
          ) : error ? (
            <div className="flex h-full items-center justify-center p-6 text-center text-sm text-red-600 dark:text-red-400">
              <p className="flex items-start gap-2">
                <Info size={18} className="mt-0.5 shrink-0" />
                {error}
              </p>
            </div>
          ) : pdfUrl ? (
            <iframe
              src={pdfUrl}
              title="Cover page PDF preview"
              className="h-full w-full"
            />
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-gray-100 dark:border-gray-800 px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-gray-200 dark:border-gray-700 px-4 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            Close
          </button>
          {pdfUrl ? (
            <a
              href={pdfUrl}
              download="academic-cover-page.pdf"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              <Download size={17} />
              Download PDF
            </a>
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white opacity-60"
            >
              <Download size={17} />
              Download PDF
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Send, Star } from "lucide-react";
import toast from "react-hot-toast";
import { useSession } from "@/lib/auth-client";

/**
 * Public feedback submission form (homepage). Signed-in users get their
 * display name prefilled from the session — their email is never used or
 * shown. Submissions are stored as "pending" until an admin approves them.
 */
export default function FeedbackForm() {
  const { data: session } = useSession();
  const [displayName, setDisplayName] = useState("");
  const [nameTouched, setNameTouched] = useState(false);
  const [message, setMessage] = useState("");
  const [rating, setRating] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Prefilled from the signed-in user's display name until the user
  // edits the field themselves (derived value — no effect needed).
  const sessionName = session?.user?.name ?? "";
  const effectiveDisplayName = nameTouched
    ? displayName
    : displayName || sessionName;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    const trimmedName = effectiveDisplayName.trim();
    const trimmedMessage = message.trim();
    if (!trimmedName) {
      toast.error("Please enter your display name.");
      return;
    }
    if (trimmedMessage.length < 3) {
      toast.error("Please write a short feedback message.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: trimmedName,
          message: trimmedMessage,
          rating: rating ?? undefined,
        }),
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        toast.error(data?.error || "Feedback could not be submitted.");
        return;
      }

      toast.success("Thank you! Your feedback has been submitted for review.");
      setMessage("");
      setRating(null);
    } catch (err) {
      console.error("Feedback submission error:", err);
      toast.error("Feedback could not be submitted. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-3 text-sm text-gray-900 dark:text-gray-100 outline-none transition placeholder:text-gray-400 dark:placeholder:text-gray-500 dark:text-gray-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:border-emerald-500";

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 text-left shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-8"
    >
      <label className="block">
        <span className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
          Your display name
        </span>
        <input
          value={effectiveDisplayName}
          onChange={(event) => {
            setDisplayName(event.target.value);
            setNameTouched(true);
          }}
          maxLength={80}
          required
          autoComplete="name"
          placeholder="How should we show your name?"
          className={inputClass}
        />
      </label>

      <div className="mt-5">
        <span className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
          Your rating <span className="font-normal text-gray-400">(optional)</span>
        </span>
        <div className="flex items-center gap-1" role="radiogroup" aria-label="Star rating">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={rating === value}
              aria-label={`${value} star${value === 1 ? "" : "s"}`}
              onClick={() => setRating(rating === value ? null : value)}
              className="rounded p-0.5 transition hover:scale-110"
            >
              <Star
                size={22}
                className={
                  rating !== null && value <= rating
                    ? "fill-amber-400 text-amber-400"
                    : "text-gray-300 dark:text-gray-600"
                }
              />
            </button>
          ))}
          {rating !== null && (
            <span className="ml-2 text-sm text-gray-400">{rating}/5</span>
          )}
        </div>
      </div>

      <label className="mt-5 block">
        <span className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
          Your feedback
        </span>
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          required
          minLength={3}
          maxLength={2000}
          rows={5}
          placeholder="Tell us what you think about CoverMaker…"
          className={`${inputClass} resize-none`}
        />
        <span className="mt-1 block text-right text-xs text-gray-400">
          {message.trim().length}/2000
        </span>
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {submitting ? (
          <Loader2 size={17} className="animate-spin" />
        ) : (
          <Send size={17} />
        )}
        {submitting ? "Submitting…" : "Submit Feedback"}
      </button>
    </form>
  );
}

"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  Info,
  Loader2,
  Mail,
  MailCheck,
  Save,
  Trash2,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { authClient, useSession } from "@/lib/auth-client";
import {
  PROFILE_PICTURE_ACCEPT_ATTRIBUTE,
  validateProfilePictureFile,
} from "@/lib/profile-picture";
import UserAvatar from "@/components/layout/UserAvatar";

function formatDate(value: string | Date | undefined): string {
  if (!value) return "Not available";
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not available"
    : date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
}

export default function ProfilePage() {
  const router = useRouter();
  const { data: session, refetch } = useSession();
  const user = session?.user;

  if (!user) return null; // DashboardShell shows the loading state / redirects.

  // Refresh the shared session so Navbar/Sidebar avatars update too.
  const handlePictureChanged = async () => {
    await refetch();
    router.refresh();
  };

  return (
    <>
      <header>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Profile</h1>
        <p className="mt-1 text-gray-500 dark:text-gray-400">Your account information.</p>
      </header>

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        {/* Account information */}
        <section className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <UserAvatar user={user} className="h-16 w-16 text-xl" />
            <div className="min-w-0">
              <h2 className="truncate text-lg font-bold text-gray-900 dark:text-gray-100">{user.name}</h2>
              <p className="truncate text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
            </div>
          </div>

          <ProfilePictureControls user={user} onChanged={handlePictureChanged} />

          <dl className="mt-6 space-y-4 border-t border-gray-100 dark:border-gray-800 pt-6 text-sm">
            <div className="flex items-center gap-3">
              <UserRound size={18} className="shrink-0 text-gray-400" />
              <dt className="w-32 shrink-0 text-gray-500 dark:text-gray-400">Full name</dt>
              <dd className="truncate font-medium text-gray-900 dark:text-gray-100">{user.name}</dd>
            </div>
            <div className="flex items-center gap-3">
              <Mail size={18} className="shrink-0 text-gray-400" />
              <dt className="w-32 shrink-0 text-gray-500 dark:text-gray-400">Email</dt>
              <dd className="truncate font-medium text-gray-900 dark:text-gray-100">{user.email}</dd>
            </div>
            <div className="flex items-center gap-3">
              <MailCheck size={18} className="shrink-0 text-gray-400" />
              <dt className="w-32 shrink-0 text-gray-500 dark:text-gray-400">Email verified</dt>
              <dd className="font-medium text-gray-900 dark:text-gray-100">
                {user.emailVerified ? "Yes" : "No"}
              </dd>
            </div>
            <div className="flex items-center gap-3">
              <CalendarDays size={18} className="shrink-0 text-gray-400" />
              <dt className="w-32 shrink-0 text-gray-500 dark:text-gray-400">Member since</dt>
              <dd className="font-medium text-gray-900 dark:text-gray-100">{formatDate(user.createdAt)}</dd>
            </div>
          </dl>
        </section>

        {/* Edit profile */}
        <section className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">Edit Profile</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            You can update your display name below. Your profile picture can be
            uploaded or changed in the Account Information section.
          </p>

          {/* Keyed by user id so the form initializes from the session user. */}
          <EditProfileForm
            key={user.id}
            initialName={user.name}
            email={user.email}
            onSaved={refetch}
          />
        </section>
      </div>
    </>
  );
}

function ProfilePictureControls({
  user,
  onChanged,
}: {
  user: { name: string; email: string; image?: string | null };
  onChanged: () => Promise<void>;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [confirmingRemove, setConfirmingRemove] = useState(false);

  // Ask the server whether Cloudinary is configured (secret stays server-side).
  useEffect(() => {
    let cancelled = false;
    fetch("/api/profile-picture")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { configured?: boolean } | null) => {
        if (!cancelled) setConfigured(data?.configured ?? false);
      })
      .catch(() => {
        if (!cancelled) setConfigured(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Release the local preview object URL whenever it is replaced/cleared.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const busy = uploading || removing;
  const uploadDisabled = busy || configured !== true;

  const clearSelection = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const error = validateProfilePictureFile(file);
    if (error) {
      toast.error(error);
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setConfirmingRemove(false);
  };

  const handleUpload = async () => {
    if (!selectedFile || uploading) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch("/api/profile-picture", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
        image?: string;
      } | null;

      if (!response.ok) {
        toast.error(data?.error || "Profile picture could not be uploaded.");
        return;
      }

      toast.success("Profile picture updated successfully.");
      clearSelection();
      await onChanged();
    } catch (err) {
      console.error("Profile picture upload error:", err);
      toast.error("Profile picture could not be uploaded. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    if (removing) return;

    setRemoving(true);
    try {
      const response = await fetch("/api/profile-picture", { method: "DELETE" });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        toast.error(data?.error || "Profile picture could not be removed.");
        return;
      }

      toast.success("Profile picture removed.");
      setConfirmingRemove(false);
      clearSelection();
      await onChanged();
    } catch (err) {
      console.error("Profile picture removal error:", err);
      toast.error("Profile picture could not be removed. Please try again.");
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div className="mt-6 border-t border-gray-100 dark:border-gray-800 pt-6">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Profile Picture</h3>

      {configured === false && (
        <p className="mt-3 flex items-start gap-2 rounded-xl bg-gray-50 dark:bg-gray-800/60 px-4 py-3 text-xs text-gray-600 dark:text-gray-400">
          <Info size={15} className="mt-0.5 shrink-0" />
          Profile picture upload is not configured yet. Add the Cloudinary
          environment variables on the server to enable it.
        </p>
      )}

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
        {previewUrl ? (
          // Local preview of the selected file (object URL, never stored).
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt="Selected profile picture preview"
            className="h-20 w-20 shrink-0 rounded-full object-cover"
          />
        ) : (
          <UserAvatar user={user} className="h-20 w-20 text-2xl" />
        )}

        <div className="space-y-2">
          <input
            ref={inputRef}
            id="profile-picture-input"
            type="file"
            accept={PROFILE_PICTURE_ACCEPT_ATTRIBUTE}
            onChange={handleSelect}
            disabled={uploadDisabled}
            className="hidden"
          />

          {!selectedFile ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <label
                  htmlFor="profile-picture-input"
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 ${
                    uploadDisabled ? "pointer-events-none cursor-not-allowed opacity-60" : ""
                  }`}
                >
                  <Upload size={16} />
                  {user.image ? "Change Picture" : "Upload Picture"}
                </label>

                {user.image && !confirmingRemove && (
                  <button
                    type="button"
                    onClick={() => setConfirmingRemove(true)}
                    disabled={busy}
                    className="inline-flex items-center gap-2 rounded-xl border border-red-200 dark:border-red-900 px-4 py-2.5 text-sm font-semibold text-red-600 dark:text-red-400 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Trash2 size={16} />
                    Remove Picture
                  </button>
                )}
              </div>

              {confirmingRemove && (
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Remove this picture?</span>
                  <button
                    type="button"
                    onClick={handleRemove}
                    disabled={removing}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
                  >
                    {removing ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Trash2 size={14} />
                    )}
                    {removing ? "Removing..." : "Yes, remove"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingRemove(false)}
                    disabled={removing}
                    className="rounded-lg border border-gray-200 dark:border-gray-700 px-3 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-300 disabled:opacity-60"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleUpload}
                disabled={uploadDisabled}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {uploading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Upload size={16} />
                )}
                {uploading ? "Uploading..." : "Upload Picture"}
              </button>
              <button
                type="button"
                onClick={clearSelection}
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 dark:border-gray-700 px-4 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 transition hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-60"
              >
                <X size={16} />
                Cancel
              </button>
            </div>
          )}

          <p className="text-xs text-gray-400">
            JPEG, PNG, or WebP. Maximum size 2MB.
            {configured === null ? " Checking upload availability…" : ""}
          </p>
        </div>
      </div>
    </div>
  );
}

function EditProfileForm({
  initialName,
  email,
  onSaved,
}: {
  initialName: string;
  email: string;
  onSaved: () => Promise<unknown>;
}) {
  const [name, setName] = useState(initialName);
  const [saving, setSaving] = useState(false);

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      toast.error("Name must be at least 2 characters.");
      return;
    }
    if (trimmedName === initialName) {
      toast("No changes to save.");
      return;
    }

    setSaving(true);
    try {
      // Better Auth's built-in update-user endpoint (already exposed by
      // the existing /api/auth/[...all] route) — no new backend needed.
      const { error } = await authClient.updateUser({ name: trimmedName });

      if (error) {
        toast.error(error.message || "Profile could not be updated.");
        return;
      }

      toast.success("Profile updated successfully.");
      await onSaved();
    } catch (err) {
      console.error("Update Profile Error:", err);
      toast.error("Profile could not be updated. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="mt-6 space-y-5">
      <div>
        <label
          htmlFor="profile-name"
          className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          Full Name
        </label>
        <input
          id="profile-name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          minLength={2}
          maxLength={100}
          autoComplete="name"
          placeholder="Enter your name"
          className="w-full rounded-xl border border-gray-200 dark:border-gray-700 px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
        />
      </div>

      <div>
        <label
          htmlFor="profile-email"
          className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          Email Address
        </label>
        <input
          id="profile-email"
          type="email"
          value={email}
          disabled
          aria-describedby="profile-email-hint"
          className="w-full cursor-not-allowed rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60 px-4 py-3 text-sm text-gray-500 dark:text-gray-400"
        />
        <p id="profile-email-hint" className="mt-2 text-xs text-gray-400">
          Email cannot be changed here.
        </p>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {saving ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
        {saving ? "Saving..." : "Save Changes"}
      </button>
    </form>
  );
}

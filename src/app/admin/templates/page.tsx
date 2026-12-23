"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Info, Loader2, Pencil, Plus, Power, X } from "lucide-react";
import toast from "react-hot-toast";
import AdminConfirmDialog from "@/components/admin/AdminConfirmDialog";
import AdminPagination from "@/components/admin/AdminPagination";
import {
  inputClass,
  selectClass,
  statusBadgeClass,
} from "@/components/admin/admin-utils";

type TemplateItem = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  previewImage?: string;
  isActive: boolean;
  institutionTypes?: string[];
};

type TemplateForm = {
  name: string;
  slug: string;
  description: string;
  previewImage: string;
  isActive: boolean;
  college: boolean;
  university: boolean;
};

const EMPTY_FORM: TemplateForm = {
  name: "",
  slug: "classic",
  description: "",
  previewImage: "",
  isActive: true,
  college: true,
  university: true,
};

async function fetchTemplates(page: number) {
  const response = await fetch(
    `/api/admin/templates?page=${page}&limit=10`,
  );
  const data = (await response.json().catch(() => null)) as {
    items?: TemplateItem[];
    pagination?: { total: number; totalPages: number };
    error?: string;
  } | null;

  if (!response.ok) {
    throw new Error(data?.error || "Templates could not be loaded.");
  }

  return {
    items: data?.items ?? [],
    total: data?.pagination?.total ?? 0,
    totalPages: data?.pagination?.totalPages ?? 1,
  };
}

export default function AdminTemplatesPage() {
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<TemplateForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deactivating, setDeactivating] = useState<TemplateItem | null>(null);

  const load = useCallback(async (nextPage: number) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchTemplates(nextPage);
      setTemplates(result.items);
      setTotal(result.total);
      setTotalPages(result.totalPages);
    } catch (err) {
      console.error("Admin templates load error:", err);
      setError(
        err instanceof Error ? err.message : "Templates could not be loaded.",
      );
      setTemplates([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchTemplates(page)
      .then((result) => {
        if (cancelled) return;
        setTemplates(result.items);
        setTotal(result.total);
        setTotalPages(result.totalPages);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        console.error("Admin templates load error:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Templates could not be loaded.",
        );
        setTemplates([]);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [page]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEdit = (template: TemplateItem) => {
    setEditingId(template._id);
    setForm({
      name: template.name,
      slug: template.slug,
      description: template.description,
      previewImage: template.previewImage ?? "",
      isActive: template.isActive,
      college: (template.institutionTypes ?? []).includes("college"),
      university: (template.institutionTypes ?? []).includes("university"),
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;

    const institutionTypes = [
      ...(form.college ? ["college"] : []),
      ...(form.university ? ["university"] : []),
    ];
    if (institutionTypes.length === 0) {
      toast.error("Select at least one institution type.");
      return;
    }

    const body = {
      name: form.name.trim(),
      slug: form.slug,
      description: form.description.trim(),
      previewImage: form.previewImage.trim() || undefined,
      isActive: form.isActive,
      institutionTypes,
    };

    setSaving(true);
    try {
      const response = editingId
        ? await fetch(`/api/admin/templates/${editingId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          })
        : await fetch("/api/admin/templates", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        toast.error(data?.error || "Template could not be saved.");
        return;
      }

      toast.success(
        editingId ? "Template updated." : "Template created.",
      );
      closeForm();
      await load(page);
    } catch (err) {
      console.error("Template save error:", err);
      toast.error("Template could not be saved. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const setTemplateActive = async (template: TemplateItem, active: boolean) => {
    setBusyId(template._id);
    try {
      const response = await fetch(`/api/admin/templates/${template._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: active }),
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        toast.error(data?.error || "Template could not be updated.");
        return;
      }

      toast.success(
        active
          ? "Template activated."
          : "Template deactivated.",
      );
      await load(page);
    } catch (err) {
      console.error("Template activation error:", err);
      toast.error("Template could not be updated. Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDeactivate = async () => {
    if (!deactivating || busyId) return;
    await setTemplateActive(deactivating, false);
    setDeactivating(null);
  };

  const fieldLabel = "mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300";

  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Templates</h1>
          <p className="mt-1 text-gray-500 dark:text-gray-400">
            Database template records. Until records exist, the public API
            serves the static classic/elegant/minimal defaults.
          </p>
        </div>
        {!showForm && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            <Plus size={17} />
            Add Template
          </button>
        )}
      </header>

      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-100 dark:border-amber-800 bg-amber-50 dark:bg-amber-950 px-5 py-4 text-sm text-amber-900 dark:text-amber-100">
        <Info size={18} className="mt-0.5 shrink-0" />
        <p>
          Once any active template records exist, the public templates API
          serves those records instead of the static defaults — create
          records for all three designs (classic, elegant, minimal) before
          activating any of them. The Create Cover page currently uses its
          built-in static templates and is unaffected.
        </p>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
              {editingId ? "Edit Template" : "New Template"}
            </h2>
            <button
              type="button"
              onClick={closeForm}
              aria-label="Close template form"
              className="rounded-lg p-1.5 text-gray-500 dark:text-gray-400 transition hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <X size={18} />
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className={fieldLabel}>Name</span>
              <input
                required
                maxLength={100}
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                placeholder="Classic Academic"
                className={`${inputClass} w-full`}
              />
            </label>
            <label className="block">
              <span className={fieldLabel}>Slug</span>
              <select
                value={form.slug}
                onChange={(event) =>
                  setForm({ ...form, slug: event.target.value })
                }
                className={`${selectClass} w-full`}
              >
                <option value="classic">classic</option>
                <option value="elegant">elegant</option>
                <option value="minimal">minimal</option>
                <option value="minimalist">minimalist</option>
              </select>
            </label>
            <label className="block sm:col-span-2">
              <span className={fieldLabel}>Description</span>
              <textarea
                required
                maxLength={500}
                rows={2}
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
                className={`${inputClass} w-full`}
              />
            </label>
            <label className="block sm:col-span-2">
              <span className={fieldLabel}>Preview image URL (optional)</span>
              <input
                maxLength={2048}
                value={form.previewImage}
                onChange={(event) =>
                  setForm({ ...form, previewImage: event.target.value })
                }
                placeholder="https://…"
                className={`${inputClass} w-full`}
              />
            </label>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-5 text-sm text-gray-700 dark:text-gray-300">
            <span className="font-medium">Institution types:</span>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.college}
                onChange={(event) =>
                  setForm({ ...form, college: event.target.checked })
                }
                className="h-4 w-4 rounded border-gray-300 accent-emerald-700"
              />
              College
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.university}
                onChange={(event) =>
                  setForm({ ...form, university: event.target.checked })
                }
                className="h-4 w-4 rounded border-gray-300 accent-emerald-700"
              />
              University
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) =>
                  setForm({ ...form, isActive: event.target.checked })
                }
                className="h-4 w-4 rounded border-gray-300 accent-emerald-700"
              />
              Active
            </label>
          </div>

          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={closeForm}
              disabled={saving}
              className="rounded-xl border border-gray-200 dark:border-gray-700 px-4 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 transition hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
            >
              {saving && <Loader2 size={15} className="animate-spin" />}
              {saving ? "Saving…" : editingId ? "Save changes" : "Create template"}
            </button>
          </div>
        </form>
      )}

      {error && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-100 bg-red-50 dark:bg-red-950 px-5 py-4 text-sm text-red-700 dark:text-red-300">
          <p className="flex items-start gap-2">
            <Info size={18} className="mt-0.5 shrink-0" />
            {error}
          </p>
          <button
            type="button"
            onClick={() => void load(page)}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-white dark:bg-gray-900 px-3 py-2 font-semibold text-red-700 dark:text-red-300 shadow-sm transition hover:bg-red-100 disabled:opacity-60"
          >
            {loading && <Loader2 size={15} className="animate-spin" />}
            Retry
          </button>
        </div>
      )}

      <section className="mt-6 overflow-hidden rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 text-xs tracking-wide text-gray-400 uppercase">
                <th className="px-6 py-4 font-semibold">Name</th>
                <th className="px-6 py-4 font-semibold">Slug</th>
                <th className="px-6 py-4 font-semibold">Description</th>
                <th className="px-6 py-4 font-semibold">Institution Types</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                    <Loader2 size={18} className="mr-2 inline animate-spin" />
                    Loading templates…
                  </td>
                </tr>
              ) : templates.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                    {error
                      ? "Templates could not be loaded."
                      : "No template records yet — the static classic, elegant, and minimal templates are being served."}
                  </td>
                </tr>
              ) : (
                templates.map((template) => (
                  <tr
                    key={template._id}
                    className="border-b border-gray-50 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-100">
                      {template.name}
                    </td>
                    <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{template.slug}</td>
                    <td className="max-w-[260px] truncate px-6 py-4 text-gray-600 dark:text-gray-400">
                      {template.description}
                    </td>
                    <td className="px-6 py-4 capitalize text-gray-600 dark:text-gray-400">
                      {(template.institutionTypes ?? []).join(", ") || "—"}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadgeClass(template.isActive ? "active" : "archived")}`}
                      >
                        {template.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(template)}
                          disabled={busyId === template._id}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 dark:border-gray-700 px-3 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-300 transition hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-60"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>
                        {template.isActive ? (
                          <button
                            type="button"
                            onClick={() => setDeactivating(template)}
                            disabled={busyId === template._id}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 dark:border-red-900 px-3 py-1.5 text-xs font-semibold text-red-600 dark:text-red-400 transition hover:bg-red-50 disabled:opacity-60"
                          >
                            <Power size={14} />
                            Deactivate
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              void setTemplateActive(template, true)
                            }
                            disabled={busyId === template._id}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
                          >
                            {busyId === template._id ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <Power size={14} />
                            )}
                            Activate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {!loading && !error && (
        <AdminPagination
          page={page}
          totalPages={totalPages}
          total={total}
          onPageChange={setPage}
        />
      )}

      <AdminConfirmDialog
        open={deactivating !== null}
        title="Deactivate template?"
        message={`“${deactivating?.name ?? ""}” will stop being served by the templates API. The record itself is kept and can be reactivated.`}
        confirmLabel="Deactivate"
        destructive
        note=""
        onNoteChange={() => undefined}
        processing={busyId !== null}
        onConfirm={() => void handleConfirmDeactivate()}
        onCancel={() => setDeactivating(null)}
      />
    </>
  );
}

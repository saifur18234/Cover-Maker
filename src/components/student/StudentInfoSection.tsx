"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { GraduationCap, Loader2, Save } from "lucide-react";
import toast from "react-hot-toast";

type StudentInfoValues = {
  studentName: string;
  roll: string;
  registration: string;
  session: string;
  institutionName: string;
  department: string;
};

const EMPTY_VALUES: StudentInfoValues = {
  studentName: "",
  roll: "",
  registration: "",
  session: "",
  institutionName: "",
  department: "",
};

const FIELDS: Array<{
  key: keyof StudentInfoValues;
  label: string;
  placeholder: string;
  maxLength: number;
}> = [
  { key: "studentName", label: "Student Name", placeholder: "Your full name", maxLength: 100 },
  { key: "roll", label: "Roll Number", placeholder: "e.g. 213706", maxLength: 50 },
  { key: "registration", label: "Registration Number", placeholder: "e.g. 2021-12345", maxLength: 50 },
  { key: "session", label: "Session", placeholder: "e.g. 2021-22", maxLength: 50 },
  { key: "institutionName", label: "College / Institution Name", placeholder: "Your institution name", maxLength: 200 },
  { key: "department", label: "Department", placeholder: "e.g. Department of Mathematics", maxLength: 200 },
];

async function fetchStudentInfo(): Promise<StudentInfoValues> {
  const response = await fetch("/api/student-info");
  const data = (await response.json().catch(() => null)) as {
    studentInfo?: Partial<StudentInfoValues> | null;
    error?: string;
  } | null;

  if (!response.ok) {
    throw new Error(data?.error || "Academic information could not be loaded.");
  }

  const info = data?.studentInfo ?? {};
  return {
    studentName: info.studentName ?? "",
    roll: info.roll ?? "",
    registration: info.registration ?? "",
    session: info.session ?? "",
    institutionName: info.institutionName ?? "",
    department: info.department ?? "",
  };
}

/**
 * Dashboard section for managing the signed-in user's saved academic
 * information (used to pre-fill the Create Cover form). Records are
 * keyed server-side by the verified session user.
 */
export default function StudentInfoSection() {
  const [values, setValues] = useState<StudentInfoValues>(EMPTY_VALUES);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setValues(await fetchStudentInfo());
    } catch (err) {
      console.error("Student info load error:", err);
      toast.error(
        err instanceof Error
          ? err.message
          : "Academic information could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchStudentInfo()
      .then((info) => {
        if (cancelled) return;
        setValues(info);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        console.error("Student info load error:", err);
        toast.error(
          err instanceof Error
            ? err.message
            : "Academic information could not be loaded.",
        );
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    try {
      const response = await fetch("/api/student-info", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        toast.error(data?.error || "Academic information could not be saved.");
        return;
      }

      toast.success("Academic information saved.");
    } catch (err) {
      console.error("Student info save error:", err);
      toast.error("Academic information could not be saved. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:border-emerald-500";

  return (
    <section className="mt-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
          <GraduationCap size={20} />
        </span>
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50">
            Academic Information
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Saved once, pre-filled automatically when you create a cover.
          </p>
        </div>
      </div>

      {loading ? (
        <p className="mt-6 flex items-center gap-2 py-6 text-sm text-gray-400 dark:text-gray-500">
          <Loader2 size={16} className="animate-spin" />
          Loading your saved information…
        </p>
      ) : (
        <form onSubmit={handleSave} className="mt-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {FIELDS.map((field) => (
              <label key={field.key} className="block">
                <span className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  {field.label}
                </span>
                <input
                  value={values[field.key]}
                  maxLength={field.maxLength}
                  onChange={(event) =>
                    setValues({ ...values, [field.key]: event.target.value })
                  }
                  placeholder={field.placeholder}
                  className={inputClass}
                />
              </label>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}
              {saving ? "Saving…" : "Save Information"}
            </button>
            <button
              type="button"
              onClick={() => void load()}
              disabled={saving || loading}
              className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-60 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
            >
              Reload saved
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

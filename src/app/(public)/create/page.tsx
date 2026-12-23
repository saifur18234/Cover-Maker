"use client";

import Link from "next/link";
import { downloadCoverPDF } from "@/components/preview/CoverPDF";
import Navbar from "@/components/layout/Navbar";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  FileText,
  Eye,
  Loader2,
  Palette,
  Download,
  Save,
  User,
  GraduationCap,
} from "lucide-react";
import toast from "react-hot-toast";
import { useSession } from "@/lib/auth-client";

type CoverData = {
  exam: string;
  college: string;
  department: string;
  courseName: string;
  courseCode: string;
  submittedTo: string;
  teacherDesignation: string;
  studentName: string;
  roll: string;
  registration: string;
  session: string;
  mobile: string;
};

const initialData: CoverData = {
  exam: "Honours 1st Year Exam-2025",
  college: "Govt. Brajalal College, Khulna",
  department: "Department of Mathematics",
  courseName: "",
  courseCode: "",
  submittedTo: "",
  teacherDesignation: "",
  studentName: "",
  roll: "",
  registration: "",
  session: "",
  mobile: "",
};

const templates = [
  { id: "classic", name: "Classic Academic" },
  { id: "elegant", name: "Elegant Blue" },
  { id: "minimal", name: "Minimal Clean" },
  { id: "minimalist", name: "Minimalist" },
];

function CreateCoverForm() {
  const searchParams = useSearchParams();
  // Preselect the template when arriving from a homepage template card
  // (e.g. /create?template=elegant).
  const requestedTemplate = searchParams.get("template");
  const initialTemplate =
    requestedTemplate && templates.some((item) => item.id === requestedTemplate)
      ? requestedTemplate
      : "classic";

  const { data: session } = useSession();
  const isSignedIn = !!session?.user;

  const [data, setData] = useState(initialData);
  const [selectedTemplate, setSelectedTemplate] = useState(initialTemplate);
  const [isGenerating, setIsGenerating] = useState(false);
  const [savingDefaults, setSavingDefaults] = useState(false);
  // Fields the user edited before saved info finished loading — prefill
  // must never overwrite values they are already typing.
  const touchedFieldsRef = useRef<Set<keyof CoverData>>(new Set());

  const updateField = (field: keyof CoverData, value: string) => {
    touchedFieldsRef.current.add(field);
    setData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Signed-in users: pre-fill saved academic information (untouched fields only).
  useEffect(() => {
    if (!session?.user) return;
    let cancelled = false;

    fetch("/api/student-info")
      .then((response) => (response.ok ? response.json() : null))
      .then(
        (payload: {
          studentInfo?: {
            studentName?: string;
            roll?: string;
            registration?: string;
            session?: string;
            institutionName?: string;
            department?: string;
          } | null;
        } | null) => {
          if (cancelled) return;
          const info = payload?.studentInfo;
          if (!info) return;

          setData((prev) => {
            const next = { ...prev };
            const apply = (field: keyof CoverData, saved?: string) => {
              if (saved && !touchedFieldsRef.current.has(field)) {
                next[field] = saved;
              }
            };
            apply("studentName", info.studentName);
            apply("roll", info.roll);
            apply("registration", info.registration);
            apply("session", info.session);
            apply("college", info.institutionName);
            apply("department", info.department);
            return next;
          });
        },
      )
      .catch(() => undefined); // Pre-fill is best-effort; the form works without it.

    return () => {
      cancelled = true;
    };
  }, [session?.user]);

  /** Optional: save the current form values as the user's defaults. */
  const handleSaveDefaults = async () => {
    if (savingDefaults) return;

    setSavingDefaults(true);
    try {
      const response = await fetch("/api/student-info", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentName: data.studentName,
          roll: data.roll,
          registration: data.registration,
          session: data.session,
          institutionName: data.college,
          department: data.department,
        }),
      });
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        toast.error(payload?.error || "Default information could not be saved.");
        return;
      }

      toast.success("Default information saved.");
    } catch (err) {
      console.error("Save default information error:", err);
      toast.error("Default information could not be saved. Please try again.");
    } finally {
      setSavingDefaults(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

  const [uploadedLogo, setUploadedLogo] = useState<string | null>(null);
  const [logoError, setLogoError] = useState("");

  const defaultLogo = "/images/brajalal-college-logo.png";

  const activeLogo =
    uploadedLogo || (selectedTemplate === "classic" ? defaultLogo : null);

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/png", "image/jpeg", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setLogoError("Only PNG, JPG and WEBP images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setLogoError("Logo size must be less than 2MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        setUploadedLogo(reader.result);
        setLogoError("");
      }
    };

    reader.onerror = () => {
      setLogoError("Unable to read this image.");
    };

    reader.readAsDataURL(file);
  };

  const handleGeneratePDF = async () => {
    setIsGenerating(true);

    try {
      let pdfLogo = activeLogo;

      // Resolve default public logo into an image Data URL
      if (pdfLogo?.startsWith("/")) {
        const response = await fetch(pdfLogo);

        if (!response.ok) {
          throw new Error("College logo could not be loaded.");
        }

        const blob = await response.blob();

        pdfLogo = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();

          reader.onload = () => {
            if (typeof reader.result === "string") {
              resolve(reader.result);
            } else {
              reject(new Error("Logo conversion failed."));
            }
          };

          reader.onerror = () => {
            reject(new Error("Logo conversion failed."));
          };

          reader.readAsDataURL(blob);
        });
      }

      await downloadCoverPDF(data, pdfLogo, selectedTemplate);
      toast.success("PDF downloaded successfully.");

      // The PDF was generated successfully — now record the cover and
      // the generation in the backend (best-effort: the download has
      // already happened, so a recording failure must not surface as a
      // generation failure). Guests are identified by the secure
      // HttpOnly cookie the server sets on these calls.
      const coverData = {
        institutionType: "college" as const,
        institutionName: data.college,
        department: data.department,
        examTitle: data.exam,
        courseName: data.courseName,
        courseCode: data.courseCode,
        submittedTo: data.submittedTo,
        teacherDesignation: data.teacherDesignation || undefined,
        studentName: data.studentName,
        roll: data.roll,
        registration: data.registration,
        session: data.session,
        mobile: data.mobile || undefined,
        // Only remote logos are stored; uploaded logos are data URLs and
        // are intentionally not persisted.
        logoUrl: activeLogo?.startsWith("http") ? activeLogo : undefined,
      };

      let coverId: string | undefined;
      try {
        const coverResponse = await fetch("/api/covers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...coverData, templateId: selectedTemplate }),
        });
        const coverJson = (await coverResponse.json().catch(() => null)) as {
          cover?: { _id?: string };
        } | null;
        coverId = coverJson?.cover?._id;
      } catch (error) {
        console.error("Cover recording failed:", error);
      }

      try {
        await fetch("/api/generations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            templateId: selectedTemplate,
            coverData,
            coverId,
            // One key per generation click: retrying this POST cannot
            // create a duplicate Generation record.
            idempotencyKey: crypto.randomUUID(),
          }),
        });
      } catch (error) {
        console.error("Generation recording failed:", error);
      }
    } catch (error) {
      console.error("PDF Generation Error:", error);
      toast.error(
        error instanceof Error ? error.message : "PDF could not be generated.",
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f8faf9] dark:bg-gray-950">
      <Navbar />

      <div className="mx-auto max-w-7xl px-5 py-10">
        <div className="mb-10">
          <p className="text-sm font-semibold text-emerald-700">
            COVER GENERATOR
          </p>
          <h2 className="mt-2 text-3xl font-bold">Create Your Cover Page</h2>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Fill in your academic information and customize your cover page.
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-2">
          {/* Form Section */}
          <section className="space-y-6">
            {/* Academic Information */}
            <div className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950 p-3 text-emerald-700">
                  <GraduationCap size={22} />
                </div>
                <div>
                  <h3 className="font-bold">Academic Information</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    College and course details
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {[
                  ["exam", "Exam Title"],
                  ["college", "College Name"],
                  ["department", "Department"],
                  ["courseName", "Course Name"],
                  ["courseCode", "Course Code"],
                  ["submittedTo", "Submitted To"],
                  ["teacherDesignation", "Teacher Designation"],
                ].map(([field, label]) => (
                  <div key={field}>
                    <label
                      htmlFor={`academic-${field}`}
                      className="mb-2 block text-sm font-medium"
                    >
                      {label}
                    </label>
                    <input
                      id={`academic-${field}`}
                      className={inputClass}
                      value={data[field as keyof CoverData]}
                      onChange={(e) =>
                        updateField(field as keyof CoverData, e.target.value)
                      }
                      placeholder={`Enter ${label}`}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Student Information */}
            <div className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 dark:bg-blue-950 p-3 text-blue-700">
                  <User size={22} />
                </div>
                <div>
                  <h3 className="font-bold">Student Information</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Your personal academic details
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {[
                  ["studentName", "Student's Name"],
                  ["roll", "Roll Number"],
                  ["registration", "Registration Number"],
                  ["session", "Session"],
                  ["mobile", "Mobile Number"],
                ].map(([field, label]) => (
                  <div key={field}>
                    <label
                      htmlFor={`student-${field}`}
                      className="mb-2 block text-sm font-medium"
                    >
                      {label}
                    </label>
                    <input
                      id={`student-${field}`}
                      className={inputClass}
                      value={data[field as keyof CoverData]}
                      onChange={(e) =>
                        updateField(field as keyof CoverData, e.target.value)
                      }
                      placeholder={`Enter ${label}`}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* College Logo Upload */}
            <div className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-purple-50 dark:bg-purple-950 p-3 text-purple-700">
                  <GraduationCap size={22} />
                </div>

                <div>
                  <h3 className="font-bold">College Logo</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Upload or customize your college logo
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-gray-300 bg-gray-50 dark:bg-gray-800/60 p-2">
                  {activeLogo ? (
                    <img
                      src={activeLogo}
                      alt="College Logo"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="text-center text-xs text-gray-400">
                      No Logo
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <label
                    htmlFor="college-logo"
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
                  >
                    <Palette size={17} />
                    Upload Logo
                  </label>

                  <input
                    id="college-logo"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />

                  <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                    PNG, JPG or WEBP. Maximum size 2MB.
                  </p>

                  {uploadedLogo && (
                    <button
                      type="button"
                      onClick={() => {
                        setUploadedLogo(null);
                        setLogoError("");
                        const input = document.getElementById(
                          "college-logo",
                        ) as HTMLInputElement | null;

                        if (input) input.value = "";
                      }}
                      className="mt-3 text-xs font-semibold text-red-600 dark:text-red-400 hover:underline"
                    >
                      Reset to Default Logo
                    </button>
                  )}
                </div>
              </div>

              {logoError && (
                <p className="mt-3 text-sm text-red-600 dark:text-red-400">{logoError}</p>
              )}
            </div>

            {/* Template Selection */}
            <div className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 shadow-sm">
              <div className="mb-5 flex items-center gap-3">
                <Palette className="text-emerald-700" />
                <h3 className="font-bold">Choose Your Template</h3>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {templates.map((template) => (
                  <button
                    key={template.id}
                    type="button"
                    onClick={() => setSelectedTemplate(template.id)}
                    className={`rounded-xl border p-4 text-sm font-semibold transition ${
                      selectedTemplate === template.id
                        ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300"
                        : "border-gray-200 dark:border-gray-700 hover:border-emerald-300"
                    }`}
                  >
                    <FileText className="mx-auto mb-2" size={25} />
                    {template.name}
                    {selectedTemplate === template.id && (
                      <span className="mt-2 block text-xs">Selected</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Live Preview */}
          <section className="lg:sticky lg:top-24">
            <div className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h3 className="font-bold">Live Preview</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Your cover page updates as you type.
                  </p>
                </div>
                <Eye className="text-emerald-700" />
              </div>

              <div className="bg-gray-100 dark:bg-gray-800 p-3 sm:p-6">
                <div
                  className={`mx-auto aspect-[210/297] max-w-[420px] bg-white dark:bg-gray-900 p-5 shadow-lg sm:p-8 ${
                    selectedTemplate === "classic"
                      ? "border-[6px] border-double border-gray-800"
                      : selectedTemplate === "elegant"
                        ? "border-4 border-blue-200"
                        : selectedTemplate === "minimalist"
                          ? ""
                          : "border border-gray-200 dark:border-gray-700"
                  }`}
                >
                  <div className="flex h-full flex-col items-center text-center text-gray-800 dark:text-gray-200">
                    <h4 className="text-sm font-bold uppercase sm:text-base">
                      {data.college || "College Name"}
                    </h4>

                    <p className="mt-2 text-xs">
                      {data.department || "Department"}
                    </p>

                    {selectedTemplate !== "minimalist" && (
                      <div
                        className={`my-6 flex items-center justify-center ${
                          selectedTemplate === "classic"
                            ? "h-[132px] w-[132px]"
                            : "h-20 w-20"
                        }`}
                      >
                        {activeLogo ? (
                          <img
                            src={activeLogo}
                            alt="College Logo"
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <GraduationCap size={45} className="text-gray-400" />
                        )}
                      </div>
                    )}

                    <h3 className="text-sm font-bold sm:text-lg">
                      PRACTICAL / ASSIGNMENT
                    </h3>

                    <p className="mt-2 text-xs">{data.exam}</p>

                    <div className="mt-8 w-full space-y-3 text-left text-xs">
                      <p>
                        <strong>Course Name:</strong>{" "}
                        {data.courseName || "__________"}
                      </p>
                      <p>
                        <strong>Course Code:</strong>{" "}
                        {data.courseCode || "__________"}
                      </p>
                    </div>

                    <div className="mt-8 w-full text-xs">
                      <p className="font-bold">Submitted To:</p>
                      <p className="mt-2 font-bold">
                        {data.submittedTo || "Teacher Name"}
                      </p>
                      <p className="mt-1 italic">{data.teacherDesignation}</p>
                    </div>

                    <div className="mt-8 w-full text-xs">
                      <p className="font-bold">Submitted By:</p>

                      <div className="mt-3 space-y-2 text-left">
                        <p>
                          Student&apos;s Name: {data.studentName || "__________"}
                        </p>
                        <p>Roll No: {data.roll || "__________"}</p>
                        <p>Registration: {data.registration || "__________"}</p>
                        <p>Session: {data.session || "__________"}</p>
                        <p>Mobile: {data.mobile || "__________"}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGeneratePDF}
                disabled={isGenerating}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Download size={19} />
                {isGenerating ? "Generating PDF..." : "Generate & Download PDF"}
              </button>

              <p className="mt-3 text-center text-xs text-gray-400">
                Your academic cover page will be downloaded as an A4 PDF.
              </p>

              {isSignedIn ? (
                <button
                  type="button"
                  onClick={handleSaveDefaults}
                  disabled={savingDefaults}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-5 py-3 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-emerald-800 dark:bg-gray-900 dark:text-emerald-400 dark:hover:bg-emerald-950"
                >
                  {savingDefaults ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <Save size={17} />
                  )}
                  {savingDefaults
                    ? "Saving…"
                    : "Save as my default information"}
                </button>
              ) : (
                <p className="mt-3 text-center text-xs text-gray-400 dark:text-gray-500">
                  <Link
                    href="/sign-in"
                    className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                  >
                    Sign in
                  </Link>{" "}
                  to save your academic information and have it pre-filled
                  automatically next time.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

export default function CreateCoverPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#f8faf9] dark:bg-gray-950">
          <Navbar />
          <div className="mx-auto max-w-7xl px-5 py-10 text-sm text-gray-500 dark:text-gray-400">
            Loading cover generator…
          </div>
        </main>
      }
    >
      <CreateCoverForm />
    </Suspense>
  );
}

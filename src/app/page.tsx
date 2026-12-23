import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  FileText,
  LayoutTemplate,
  Palette,
  Sparkles,
  ShieldCheck,
  Zap,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import FeedbackForm from "@/components/feedback/FeedbackForm";

const features = [
  {
    icon: LayoutTemplate,
    title: "Multiple Templates",
    description:
      "Choose from different professional academic cover page designs.",
  },
  {
    icon: Download,
    title: "Instant PDF Download",
    description:
      "Generate your cover page and download it as a high-quality PDF.",
  },
  {
    icon: Palette,
    title: "Live Preview",
    description: "See your cover page design before generating the final PDF.",
  },
  {
    icon: ShieldCheck,
    title: "Save Your Covers",
    description: "Create an account to save, edit and manage your cover pages.",
  },
];

const steps = [
  {
    number: "01",
    title: "Fill Your Information",
    description:
      "Enter your college, course and personal academic information.",
  },
  {
    number: "02",
    title: "Choose a Template",
    description: "Select your favorite design and preview your cover page.",
  },
  {
    number: "03",
    title: "Download Your PDF",
    description: "Generate your academic cover page and download it instantly.",
  },
];

const templates = [
  {
    name: "Classic Academic",
    category: "Formal Design",
    style: "classic",
  },
  {
    name: "Elegant Blue",
    category: "Modern Design",
    style: "elegant",
  },
  {
    name: "Minimal Clean",
    category: "Minimal Design",
    style: "minimal",
  },
  {
    name: "Minimalist",
    category: "Text-Based Design",
    style: "minimalist",
  },
];

function CoverPreview({ style }: { style: string }) {
  return (
    <div className="aspect-[3/4] rounded-lg bg-white dark:bg-gray-900 p-3 shadow-sm sm:p-5">
      <div
        className={`flex h-full flex-col items-center border p-3 text-center ${
          style === "classic"
            ? "border-double border-[5px] border-gray-800"
            : style === "elegant"
              ? "border-blue-300"
              : "border-gray-200 dark:border-gray-700"
        }`}
      >
        <div
          className={`mt-2 text-[8px] font-bold sm:text-xs ${
            style === "elegant" ? "text-blue-600" : "text-gray-800 dark:text-gray-200"
          }`}
        >
          GOVT. BRAJALAL COLLEGE, KHULNA
        </div>

        <div className="mt-1 text-[6px] text-gray-600 dark:text-gray-400 sm:text-[9px]">
          Department of Mathematics
        </div>

        {style !== "minimalist" && (
          <div className="my-5 flex h-12 w-12 items-center justify-center rounded-full border border-blue-200 bg-blue-50 dark:bg-blue-950 sm:h-16 sm:w-16">
            <FileText className="h-6 w-6 text-blue-700 sm:h-8 sm:w-8" />
          </div>
        )}

        <div className="text-[9px] font-bold text-gray-800 dark:text-gray-200 sm:text-sm">
          PRACTICAL NOTE BOOK
        </div>

        <div className="mt-1 text-[7px] text-gray-600 dark:text-gray-400 sm:text-[10px]">
          Honours 1st Year Exam-2025
        </div>

        <div className="mt-5 w-full space-y-2 text-left text-[6px] text-gray-700 dark:text-gray-300 sm:text-[9px]">
          <p>Course Name : Math Lab - I</p>
          <p>Course Code : 213706</p>
        </div>

        <div className="mt-5 text-[7px] font-bold text-gray-800 dark:text-gray-200 sm:text-[10px]">
          Submitted To:
        </div>

        <div className="mt-1 text-[6px] font-bold text-gray-600 dark:text-gray-400 sm:text-[9px]">
          Teacher Name
        </div>

        <div className="mt-5 text-[7px] font-bold text-gray-800 dark:text-gray-200 sm:text-[10px]">
          Submitted By:
        </div>

        <div className="mt-2 w-full space-y-2 text-left text-[6px] text-gray-600 dark:text-gray-400 sm:text-[9px]">
          <p>Student&apos;s Name : __________</p>
          <p>Roll No : __________</p>
          <p>Registration : __________</p>
          <p>Session : __________</p>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f8faf9] dark:bg-gray-950 text-[#17251e] dark:text-gray-100">
      <Navbar />

      {/* Hero Section */}
      <section className="relative">
        <div className="absolute -left-32 top-10 h-72 w-72 rounded-full bg-emerald-100/60 blur-3xl" />
        <div className="absolute -right-32 bottom-0 h-72 w-72 rounded-full bg-blue-100/50 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white dark:bg-gray-900 px-4 py-2 text-xs font-semibold text-emerald-800 dark:text-emerald-300 shadow-sm">
              <Sparkles size={15} />
              Your Academic Cover, Made Easy
            </div>

            <h2 className="max-w-xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Create Beautiful
              <span className="block text-emerald-700">Academic Covers</span>
              In Minutes.
            </h2>

            <p className="mt-6 max-w-lg text-base leading-8 text-gray-600 dark:text-gray-400">
              Create professional cover pages for your practical, assignments
              and academic projects. Choose a template, fill in your information
              and download your PDF.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/create"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-700/20 transition hover:-translate-y-1 hover:bg-emerald-800"
              >
                Create Cover Page
                <ArrowRight size={18} />
              </Link>

              <Link
                href="/#templates"
                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-6 py-3.5 text-sm font-semibold text-gray-700 dark:text-gray-300 transition hover:border-emerald-600 hover:text-emerald-700"
              >
                Explore Templates
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm text-gray-500 dark:text-gray-400">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-emerald-600" />
                No login required
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-emerald-600" />
                PDF Download
              </span>
            </div>
          </div>

          {/* Hero Preview */}
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -inset-5 rounded-[2rem] bg-emerald-100/60 blur-2xl" />
            <div className="relative rotate-2 rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 shadow-2xl">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold">Live Preview</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Your academic cover page
                  </p>
                </div>
                <span className="rounded-full bg-emerald-50 dark:bg-emerald-950 px-3 py-1 text-xs font-semibold text-emerald-700">
                  Preview
                </span>
              </div>
              <div className="mx-auto max-w-[250px]">
                <CoverPreview style="classic" />
              </div>
              <div className="mt-4 flex items-center justify-between rounded-xl bg-gray-50 dark:bg-gray-800/60 p-3">
                <div className="flex items-center gap-2">
                  <FileText className="text-emerald-700" size={20} />
                  <div>
                    <p className="text-xs font-semibold">Academic Cover</p>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400">PDF Document</p>
                  </div>
                </div>
                <CheckCircle2 className="text-emerald-600" size={20} />
              </div>
            </div>
            <div className="absolute -bottom-6 -left-8 hidden items-center gap-3 rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 shadow-xl sm:flex">
              <div className="rounded-lg bg-emerald-100 p-2 text-emerald-700">
                <Zap size={22} />
              </div>
              <div>
                <p className="text-sm font-bold">Quick & Easy</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Create in minutes</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Templates */}
      <section id="templates" className="bg-white dark:bg-gray-900 py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">
                Our Templates
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                Choose Your Favorite Design
              </h2>
              <p className="mt-3 text-gray-500 dark:text-gray-400">
                Professional designs for your academic needs.
              </p>
            </div>
            <Link
              href="/#templates"
              className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:underline"
            >
              View All Templates <ArrowRight size={17} />
            </Link>
          </div>

          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {templates.map((template) => (
              <div
                key={template.style}
                className="group rounded-2xl border border-gray-100 dark:border-gray-800 bg-[#f8faf9] dark:bg-gray-950 p-5 transition hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl"
              >
                <div className="mx-auto max-w-[220px]">
                  <CoverPreview style={template.style} />
                </div>
                <div className="mt-5 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold">{template.name}</h3>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      {template.category}
                    </p>
                  </div>
                  <Link
                    href={`/create?template=${template.style}`}
                    aria-label={`Use ${template.name} template`}
                    className="rounded-full bg-emerald-700 p-3 text-white transition group-hover:bg-emerald-800"
                  >
                    <ArrowRight size={18} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">
              Simple Process
            </p>
            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
              How It Works
            </h2>
            <p className="mt-4 text-gray-500 dark:text-gray-400">
              Create your academic cover page in three simple steps.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {steps.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <span className="text-4xl font-extrabold text-emerald-100">
                  {step.number}
                </span>
                <h3 className="mt-5 text-xl font-bold">{step.title}</h3>
                <p className="mt-3 leading-7 text-gray-500 dark:text-gray-400">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-white dark:bg-gray-900 py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mb-12 text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">
              Why CoverMaker
            </p>
            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
              Everything You Need
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-gray-100 dark:border-gray-800 p-6 transition hover:border-emerald-200 hover:shadow-lg"
                >
                  <div className="mb-5 inline-flex rounded-xl bg-emerald-50 dark:bg-emerald-950 p-3 text-emerald-700">
                    <Icon size={25} />
                  </div>
                  <h3 className="font-bold">{feature.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-gray-500 dark:text-gray-400">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 py-20">
        <div className="mx-auto max-w-5xl rounded-3xl bg-emerald-800 px-6 py-14 text-center text-white sm:px-12">
          <Sparkles className="mx-auto mb-5" size={32} />
          <h2 className="text-3xl font-bold sm:text-4xl">
            Ready to Create Your Cover?
          </h2>
          <p className="mx-auto mt-4 max-w-xl leading-7 text-emerald-100">
            Start creating professional academic cover pages. No account
            required to get started.
          </p>
          <Link
            href="/create"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white dark:bg-gray-900 px-7 py-3.5 text-sm font-bold text-emerald-800 dark:text-emerald-300 transition hover:bg-emerald-50 dark:hover:bg-emerald-900"
          >
            Create Your Cover <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Feedback */}
      <section id="feedback" className="scroll-mt-24 px-5 pb-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-50">
            Share Your Feedback
          </h2>
          <p className="mx-auto mt-3 max-w-xl leading-7 text-gray-500 dark:text-gray-400">
            We would love to hear your experience with CoverMaker. Your
            approved feedback will be shown on our community feedback page.
          </p>
          <div className="mt-8">
            <FeedbackForm />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 dark:border-gray-800 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 px-5 py-8 sm:flex-row sm:items-center lg:px-8">
          <div>
            <h3 className="font-bold text-gray-900 dark:text-gray-50">
              Cover<span className="text-emerald-700 dark:text-emerald-500">Maker</span>
            </h3>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Making academic cover pages simple.
            </p>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-gray-600 dark:text-gray-300">
            <Link href="/" className="transition hover:text-emerald-700 dark:hover:text-emerald-400">
              Home
            </Link>
            <Link href="/#templates" className="transition hover:text-emerald-700 dark:hover:text-emerald-400">
              Templates
            </Link>
            <Link href="/create" className="transition hover:text-emerald-700 dark:hover:text-emerald-400">
              Create Cover
            </Link>
            <Link href="/feedback" className="transition hover:text-emerald-700 dark:hover:text-emerald-400">
              Feedback
            </Link>
          </nav>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            © {new Date().getFullYear()} CoverMaker. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}

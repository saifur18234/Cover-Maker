import Link from "next/link";
import { MailCheck } from "lucide-react";

export default function VerifyEmailPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white dark:bg-gray-900 p-8 text-center shadow-sm">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-50">
          <MailCheck className="h-9 w-9 text-green-700" />
        </div>

        <Link href="/" className="text-3xl font-bold text-green-700">
          CoverMaker
        </Link>

        <h1 className="mt-6 text-2xl font-bold text-slate-900">
          Check Your Email
        </h1>

        <p className="mt-4 text-sm leading-7 text-slate-600">
          Your account has been created successfully! We have sent a
          verification link to your email address. Please check your inbox and
          click the verification link to activate your account.
        </p>

        <p className="mt-3 text-sm text-slate-500">
          If you cannot find the email, check your spam folder.
        </p>

        <Link
          href="/sign-in"
          className="mt-8 inline-block w-full rounded-lg bg-green-700 py-3 font-semibold text-white transition hover:bg-green-800"
        >
          Go to Sign In
        </Link>

        <Link
          href="/"
          className="mt-4 inline-block text-sm font-medium text-slate-500 hover:text-green-700"
        >
          Back to Home
        </Link>
      </div>
    </main>
  );
}

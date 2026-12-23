import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Toaster } from "react-hot-toast";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CoverMaker — Academic Cover Generator",
  description:
    "Create professional academic cover pages for practicals, assignments and projects. Choose a template, fill in your information and download your PDF.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="bg-white text-gray-900 transition-colors dark:bg-gray-950 dark:text-gray-100">
        {/* Applies the saved (or OS-preferred) theme before first paint to
            prevent a flash of the wrong theme. */}
        <Script id="theme-init" strategy="beforeInteractive">
          {`(function(){try{var t=localStorage.getItem('covermaker-theme');if(t==='dark'||((!t)&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}})()`}
        </Script>
        <Toaster
          position="top-right"
          toastOptions={{
            className:
              "bg-white text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100",
          }}
        />
        {children}
      </body>
    </html>
  );
}

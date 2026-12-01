import React from "react";
import { ArrowLeft } from "lucide-react";
import SoftwareLogo from "./SoftwareLogo";

interface NotFoundPageProps {
  onBackToHome: () => void;
}

export default function NotFoundPage({ onBackToHome }: NotFoundPageProps) {
  return (
    <main
      id="main-content"
      className="min-h-screen flex items-center justify-center px-4 py-16 bg-stone-50 dark:bg-stone-900 text-stone-900 dark:text-stone-100"
    >
      <div className="w-full max-w-md bg-white dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800 rounded-3xl p-8 sm:p-10 shadow-xl text-center space-y-6">
        <div className="inline-flex h-14 w-14 rounded-2xl bg-stone-100 dark:bg-stone-800 items-center justify-center border border-stone-200 dark:border-stone-700 p-1 shadow-xs overflow-hidden mx-auto">
          <SoftwareLogo className="h-full w-full object-cover rounded-[14px]" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-mono font-bold tracking-widest uppercase text-blue-600 dark:text-sky-400">
            404 Error
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-900 dark:text-white">
            Page not found
          </h1>
          <p className="text-sm text-stone-500 dark:text-stone-400 leading-relaxed">
            Sorry, the page you are looking for does not exist or has been moved.
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToHome}
          className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition cursor-pointer shadow-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </button>
      </div>
    </main>
  );
}

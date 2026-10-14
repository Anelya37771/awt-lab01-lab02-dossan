"use client";

import { useEffect } from "react";

export default function Error({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="flex flex-col items-start gap-4 rounded-2xl border border-red-200 bg-red-50 p-10 dark:border-red-900 dark:bg-red-950">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Something went wrong</h1>
      <p className="text-slate-600 dark:text-slate-300">
        Could not load the data. The backend may not be running.
      </p>
      <button
        onClick={() => retry()}
        className="w-fit rounded-full bg-indigo-600 px-5 py-2.5 font-semibold text-white transition-colors hover:bg-indigo-700"
      >
        Try again
      </button>
    </section>
  );
}

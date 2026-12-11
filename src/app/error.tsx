"use client";

import { useEffect } from "react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Storefront render error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#090D16] px-4 text-center text-slate-100">
      <div className="max-w-md rounded-2xl border border-white/10 bg-[#111827] p-8 shadow-2xl">
        <h1 className="text-xl font-extrabold uppercase tracking-wide text-white">
          ANDREW PRIME GROUP
        </h1>
        <p className="mt-3 text-sm text-slate-300">
          Something interrupted the page load. Please retry or contact our team directly at{" "}
          <a href="tel:+14695766154" className="font-bold text-[#EF4444] hover:underline">
            +1 (469) 576-6154
          </a>
          .
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-lg bg-[#DC2626] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#EF4444]"
        >
          Reload Showroom
        </button>
      </div>
    </div>
  );
}

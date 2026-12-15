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
    <div className="flex min-h-screen items-center justify-center bg-[#0B1014] px-4 text-center text-[#CBD5E1]">
      <div className="max-w-md rounded-2xl border border-[#1E293B] bg-[#121920] p-8 shadow-2xl">
        <h1 className="text-xl font-extrabold uppercase tracking-wide text-white">
          MICHEAL&apos;S AUTO SALES
        </h1>
        <p className="mt-3 text-sm text-[#CBD5E1]">
          Something interrupted the page load. Please retry or text/WhatsApp us directly at{" "}
          <a href="sms:+13322707352" className="font-bold text-[#10B981] hover:underline">
            +1 (332) 270-7352
          </a>
          .
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-lg bg-[#059669] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#047857]"
        >
          Reload Inventory
        </button>
      </div>
    </div>
  );
}

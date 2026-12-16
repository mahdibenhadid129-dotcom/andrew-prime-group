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
    <div className="flex min-h-screen items-center justify-center bg-[#0A0B0D] px-4 text-center text-[#CBD5E1]">
      <div className="max-w-md rounded-2xl border border-[#272B33] bg-[#121418] p-8 shadow-2xl">
        <h1 className="text-xl font-extrabold uppercase tracking-wide text-[#F8FAFC]">
          CARLOS CLASSIC MOTORS
        </h1>
        <p className="mt-3 text-sm text-[#CBD5E1]">
          Something interrupted the gallery load. Please retry or contact us directly at{" "}
          <a href="tel:+12272092682" className="font-bold text-[#DC2626] hover:underline">
            +1 (227) 209-2682
          </a>
          .
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-lg bg-[#B91C1C] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#991B1B]"
        >
          Reload Gallery
        </button>
      </div>
    </div>
  );
}

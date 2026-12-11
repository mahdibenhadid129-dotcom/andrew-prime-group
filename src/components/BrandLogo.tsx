"use client";

import { useState } from "react";

interface BrandLogoProps {
  logoUrl?: string | null;
  dealershipName: string;
  size?: "sm" | "md" | "lg";
}

export function BrandLogo({ logoUrl, dealershipName, size = "md" }: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const dims =
    size === "sm"
      ? "h-9 w-9"
      : size === "lg"
      ? "h-14 w-14"
      : "h-11 w-11";

  const showImg = Boolean(logoUrl) && !imgFailed;

  if (showImg && logoUrl) {
    return (
      <div
        className={`${dims} relative shrink-0 overflow-hidden rounded-full border border-white/20 bg-[#090D16] shadow-lg ring-1 ring-[#DC2626]/40`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoUrl}
          alt={`${dealershipName} Logo`}
          className="h-full w-full object-cover"
          onError={() => setImgFailed(true)}
        />
      </div>
    );
  }

  // Sleek circular luxury emblem fallback if the logo file is missing
  return (
    <div
      className={`${dims} relative flex shrink-0 items-center justify-center rounded-full border-2 border-[#DC2626]/80 bg-gradient-to-br from-[#1E293B] via-[#0F172A] to-[#090D16] shadow-lg ring-1 ring-white/15`}
      aria-label={`${dealershipName} Emblem`}
    >
      <svg viewBox="0 0 48 48" className="h-7 w-7" fill="none" aria-hidden="true">
        <circle cx="24" cy="24" r="20" stroke="#94A3B8" strokeWidth="1" strokeOpacity="0.45" />
        <path
          d="M11 27C13 22 18 19 24 19C30 19 35 22 37 27H11Z"
          stroke="#F8FAFC"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M16 22L20 17H28L32 22" stroke="#EF4444" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="16.5" cy="28" r="2.5" fill="#DC2626" />
        <circle cx="31.5" cy="28" r="2.5" fill="#DC2626" />
      </svg>
    </div>
  );
}

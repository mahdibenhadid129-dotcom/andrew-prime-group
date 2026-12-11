"use client";

import { useEffect, useState } from "react";

interface BrandLogoProps {
  logoUrl?: string | null;
  dealershipName: string;
  size?: "sm" | "md" | "lg";
}

const DEFAULT_LOGO = "/images/andrew-logo.png";

export function BrandLogo({ logoUrl, dealershipName, size = "md" }: BrandLogoProps) {
  const initialSrc = logoUrl?.trim() ? logoUrl.trim() : DEFAULT_LOGO;
  const [currentSrc, setCurrentSrc] = useState(initialSrc);
  const [fallbackExhausted, setFallbackExhausted] = useState(false);

  useEffect(() => {
    setCurrentSrc(logoUrl?.trim() ? logoUrl.trim() : DEFAULT_LOGO);
    setFallbackExhausted(false);
  }, [logoUrl]);

  const dims =
    size === "sm"
      ? "h-10 w-10"
      : size === "lg"
      ? "h-14 w-14"
      : "h-11 w-11";

  const handleError = () => {
    if (currentSrc !== DEFAULT_LOGO) {
      setCurrentSrc(DEFAULT_LOGO);
    } else {
      setFallbackExhausted(true);
    }
  };

  if (!fallbackExhausted) {
    return (
      <div
        className={`${dims} relative shrink-0 overflow-hidden rounded-full bg-[#090D16] shadow-lg`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={currentSrc}
          alt={`${dealershipName} Logo`}
          className="h-full w-full object-contain"
          onError={handleError}
        />
      </div>
    );
  }

  // Sleek circular luxury emblem fallback if even the bundled logo is missing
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

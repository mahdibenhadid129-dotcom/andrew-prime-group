"use client";

import { useEffect, useState } from "react";

interface BrandLogoProps {
  logoUrl?: string | null;
  dealershipName: string;
  size?: "sm" | "md" | "lg";
}

const DEFAULT_LOGO = "/images/carlos-logo.svg";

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
      <div className={`${dims} relative shrink-0 overflow-hidden rounded-full`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={currentSrc}
          alt={`${dealershipName} Logo`}
          className="h-full w-full object-contain drop-shadow-[0_2px_10px_rgba(185,28,28,0.28)]"
          onError={handleError}
        />
      </div>
    );
  }

  // Inline brushed chrome & vintage crimson heritage emblem fallback
  return (
    <div
      className={`${dims} relative flex shrink-0 items-center justify-center rounded-full border-2 border-[#94A3B8] bg-gradient-to-br from-[#181B20] via-[#121418] to-[#0A0B0D] shadow-lg ring-1 ring-[#B91C1C]/60`}
      aria-label={`${dealershipName} Emblem`}
    >
      <svg viewBox="0 0 48 48" className="h-7 w-7" fill="none" aria-hidden="true">
        <path
          d="M9 28C11 23 16 20 24 20C32 20 37 23 39 28H9Z"
          stroke="#E2E8F0"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M15 23L19 18H29L33 23" stroke="#B91C1C" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="15.5" cy="29" r="2.6" fill="#E2E8F0" />
        <circle cx="32.5" cy="29" r="2.6" fill="#E2E8F0" />
      </svg>
    </div>
  );
}

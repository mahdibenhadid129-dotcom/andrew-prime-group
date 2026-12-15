"use client";

import { useEffect, useState } from "react";

interface BrandLogoProps {
  logoUrl?: string | null;
  dealershipName: string;
  size?: "sm" | "md" | "lg";
}

const DEFAULT_LOGO = "/images/micheals-logo.svg";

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
      <div className={`${dims} relative shrink-0 overflow-hidden`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={currentSrc}
          alt={`${dealershipName} Logo`}
          className="h-full w-full object-contain drop-shadow-[0_2px_8px_rgba(245,158,11,0.22)]"
          onError={handleError}
        />
      </div>
    );
  }

  // Inline metallic gold & deep emerald shield fallback
  return (
    <div
      className={`${dims} relative flex shrink-0 items-center justify-center rounded-xl border border-[#D97706]/70 bg-gradient-to-br from-[#065F46] via-[#064E3B] to-[#0B1014] shadow-lg`}
      aria-label={`${dealershipName} Emblem`}
    >
      <svg viewBox="0 0 48 48" className="h-7 w-7" fill="none" aria-hidden="true">
        <path
          d="M9 29C11 23 16 20 24 20C32 20 37 23 39 29H9Z"
          stroke="#F8FAFC"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M15 23L19 18H29L33 23" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="15.5" cy="30" r="2.8" fill="#10B981" />
        <circle cx="32.5" cy="30" r="2.8" fill="#10B981" />
      </svg>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Check, Star } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { buildWhatsAppUrl } from "@/lib/sanitize";
import { WhatsAppIcon } from "./WhatsAppIcon";

interface HeroSectionProps {
  settings: SiteSettings;
  previewMode?: boolean;
}

const DEFAULT_HERO_BG = "/images/carlos-hero-showroom.jpg";
const LEGACY_HEROES = new Set([
  "/images/hero-showroom.svg",
  "/images/hero-showroom.jpg",
  "/images/micheals-hero-showroom.jpg",
]);

export function HeroSection({ settings, previewMode = false }: HeroSectionProps) {
  const resolveHeroUrl = (url?: string | null) => {
    const trimmed = typeof url === "string" ? url.trim() : "";
    return trimmed && !LEGACY_HEROES.has(trimmed) ? trimmed : DEFAULT_HERO_BG;
  };

  const [bgSrc, setBgSrc] = useState(resolveHeroUrl(settings?.hero_bg_url));
  const [bgFailed, setBgFailed] = useState(false);

  useEffect(() => {
    setBgSrc(resolveHeroUrl(settings?.hero_bg_url));
    setBgFailed(false);
  }, [settings?.hero_bg_url]);

  const handleBgError = () => {
    if (bgSrc !== DEFAULT_HERO_BG) {
      setBgSrc(DEFAULT_HERO_BG);
    } else {
      setBgFailed(true);
    }
  };

  const whatsappHref = buildWhatsAppUrl(
    settings?.whatsapp_number,
    `Hello ${settings?.dealership_name || "CARLOS CLASSIC MOTORS"}, I'm interested in your classic & American muscle car collection.`
  );

  const badgeParts: string[] = [];
  if (settings?.claim_verified_business_visible && settings?.claim_verified_business_text?.trim()) {
    badgeParts.push(settings.claim_verified_business_text.trim().toUpperCase());
  }
  if (
    settings?.claim_excellence_guaranteed_visible &&
    settings?.claim_excellence_guaranteed_text?.trim()
  ) {
    badgeParts.push(settings.claim_excellence_guaranteed_text.trim().toUpperCase());
  }

  // Four vintage collector checkmarks (matching the mockup)
  const checkClaims = [
    {
      visible: Boolean(settings?.claim_down_payments_visible),
      text: settings?.claim_down_payments_text || "",
    },
    {
      visible: Boolean(settings?.claim_fast_deals_visible),
      text: settings?.claim_fast_deals_text || "",
    },
    {
      visible: Boolean(settings?.claim_immediate_pickup_visible),
      text: settings?.claim_immediate_pickup_text || "",
    },
    {
      visible: Boolean(settings?.claim_easy_approval_visible),
      text: settings?.claim_easy_approval_text || "",
    },
  ].filter((c) => c.visible && c.text.trim().length > 0);

  const subtitleText = (settings?.hero_subtitle || "").trim();

  return (
    <section
      id={previewMode ? undefined : "home"}
      className={`relative overflow-hidden bg-[#0A0B0D] ${
        previewMode ? "rounded-2xl border border-[#272B33]" : ""
      }`}
    >
      {/* Brick-and-Glass Classic Car Gallery Background */}
      <div className="absolute inset-0 z-0">
        {!bgFailed ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={bgSrc}
            alt="Carlos Classic Motors Brick and Glass Muscle Car Gallery"
            className="h-full w-full object-cover object-right"
            onError={handleBgError}
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[#0A0B0D] via-[#121418] to-[#271012]" />
        )}

        {/* Deep Obsidian Left Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0B0D] via-[#0A0B0D]/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0B0D] via-transparent to-[#0A0B0D]/40" />
      </div>

      {/* Hero Content */}
      <div
        className={`relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 ${
          previewMode ? "py-8 sm:py-10" : "pb-20 pt-12 sm:pb-24 sm:pt-16 lg:pb-28 lg:pt-20"
        }`}
      >
        <div className="max-w-2xl">
          {/* Top Collector Heritage Badge */}
          {badgeParts.length > 0 && (
            <div className="mb-5 inline-flex max-w-full items-center gap-2 rounded-full border border-[#B91C1C]/45 bg-[#2A1215]/80 px-3.5 py-1.5 backdrop-blur-sm">
              <Star className="h-3 w-3 shrink-0 fill-[#DC2626] text-[#DC2626]" />
              <span className="truncate text-[10px] font-bold tracking-[0.14em] text-[#E2E8F0] sm:text-xs">
                {badgeParts.join(" • ")}
              </span>
              <Star className="h-3 w-3 shrink-0 fill-[#DC2626] text-[#DC2626]" />
            </div>
          )}

          {/* Stacked Bold Uppercase Headline */}
          <h1
            className={`font-extrabold uppercase tracking-tight text-[#F8FAFC] ${
              previewMode
                ? "text-3xl leading-[1.04] sm:text-4xl"
                : "text-4xl leading-[1.03] sm:text-5xl lg:text-[58px]"
            }`}
          >
            <span className="block">{settings.hero_headline_line1}</span>
            <span className="block">{settings.hero_headline_line2}</span>
            <span className="block">
              {settings.hero_headline_line3_prefix ? `${settings.hero_headline_line3_prefix} ` : ""}
              <span className="text-[#B91C1C]">{settings.hero_headline_accent}</span>
            </span>
          </h1>

          {/* Subheadline */}
          {subtitleText && (
            <p className="mt-4 max-w-xl text-xs font-semibold uppercase tracking-[0.08em] text-[#CBD5E1] sm:text-sm">
              {subtitleText}
            </p>
          )}

          {/* Four Brushed-Chrome Checkmark Chips */}
          {checkClaims.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs font-medium text-[#E2E8F0]">
              {checkClaims.map((claim, idx) => (
                <div
                  key={idx}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#272B33] bg-[#121418]/85 px-2.5 py-1.5 backdrop-blur-sm"
                >
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" strokeWidth={3} />
                  <span>{claim.text}</span>
                </div>
              ))}
            </div>
          )}

          {/* Contact Line */}
          {(settings?.hero_tagline_line || "").trim() && (
            <p className="mt-4 text-xs font-medium tracking-wide text-[#94A3B8] sm:text-sm">
              {settings.hero_tagline_line}
            </p>
          )}

          {/* Dual CTA Buttons */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href={previewMode ? undefined : "#inventory"}
              onClick={previewMode ? (e) => e.preventDefault() : undefined}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#B91C1C] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-950/60 transition-all hover:bg-[#991B1B] active:scale-[0.99]"
            >
              <span>Browse Inventory</span>
              <ArrowRight className="h-4 w-4" />
            </a>

            <a
              href={previewMode ? undefined : whatsappHref}
              target={previewMode ? undefined : "_blank"}
              rel={previewMode ? undefined : "noopener noreferrer"}
              onClick={previewMode ? (e) => e.preventDefault() : undefined}
              className="inline-flex items-center justify-center gap-2.5 rounded-lg border border-[#272B33] bg-[#121418]/90 px-5 py-3.5 text-sm font-bold text-[#F8FAFC] backdrop-blur-sm transition-all hover:border-[#22C55E]/60 hover:bg-[#181B20]"
            >
              <WhatsAppIcon className="h-4 w-4 text-[#22C55E]" />
              <span>WhatsApp: {settings.phone_display}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Check, Star } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { buildTikTokUrl, buildWhatsAppUrl } from "@/lib/sanitize";
import { WhatsAppIcon } from "./WhatsAppIcon";

interface HeroSectionProps {
  settings: SiteSettings;
  previewMode?: boolean;
}

const DEFAULT_HERO_BG = "/images/micheals-hero-showroom.jpg";
const LEGACY_HEROES = new Set(["/images/hero-showroom.svg", "/images/hero-showroom.jpg"]);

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
    `Hello ${settings?.dealership_name || "MICHEAL'S AUTO SALES"}, I'm interested in browsing your vehicles and financing options.`
  );
  const tiktokHref = buildTikTokUrl(settings?.social_handle);
  const socialHandle = settings?.social_handle?.trim() || "@micheals.auto.sal4";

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
  ].filter((c) => c.visible && c.text.trim().length > 0);

  const subtitleText = [
    (settings?.hero_subtitle || "").trim(),
    settings?.claim_easy_approval_visible && settings?.claim_easy_approval_text?.trim()
      ? settings.claim_easy_approval_text.trim().toUpperCase()
      : "",
  ]
    .filter(Boolean)
    .join(" • ");

  return (
    <section
      id={previewMode ? undefined : "home"}
      className={`relative overflow-hidden bg-[#0B1014] ${
        previewMode ? "rounded-2xl border border-[#1E293B]" : ""
      }`}
    >
      {/* Illuminated Modern Showroom Background */}
      <div className="absolute inset-0 z-0">
        {!bgFailed ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={bgSrc}
            alt="Micheal's Auto Sales Illuminated Dealership Showroom"
            className="h-full w-full object-cover object-right"
            onError={handleBgError}
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[#0B1014] via-[#121920] to-[#064E3B]/40" />
        )}

        {/* Smooth Dark Charcoal-Slate Left Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1014] via-[#0B1014]/75 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1014] via-transparent to-[#0B1014]/35" />
      </div>

      {/* Hero Content */}
      <div
        className={`relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 ${
          previewMode ? "py-8 sm:py-10" : "pb-20 pt-12 sm:pb-24 sm:pt-16 lg:pb-28 lg:pt-20"
        }`}
      >
        <div className="max-w-2xl">
          {/* Warm Metallic Gold Pill Badge */}
          {badgeParts.length > 0 && (
            <div className="mb-5 inline-flex max-w-full items-center gap-2 rounded-full border border-[#D97706]/60 bg-[#78350F]/35 px-3.5 py-1.5 backdrop-blur-sm">
              <Star className="h-3 w-3 shrink-0 fill-[#F59E0B] text-[#F59E0B]" />
              <span className="truncate text-[10px] font-bold tracking-[0.14em] text-[#FDE68A] sm:text-xs">
                {badgeParts.join(" • ")}
              </span>
              <Star className="h-3 w-3 shrink-0 fill-[#F59E0B] text-[#F59E0B]" />
            </div>
          )}

          {/* Stacked Bold Headline with Emerald Accent */}
          <h1
            className={`font-extrabold uppercase tracking-tight text-white ${
              previewMode
                ? "text-3xl leading-[1.04] sm:text-4xl"
                : "text-4xl leading-[1.03] sm:text-5xl lg:text-[60px]"
            }`}
          >
            <span className="block">{settings.hero_headline_line1}</span>
            <span className="block">{settings.hero_headline_line2}</span>
            <span className="block">
              {settings.hero_headline_line3_prefix}{" "}
              <span className="text-[#10B981]">{settings.hero_headline_accent}</span>
            </span>
          </h1>

          {/* Subheadline */}
          {subtitleText && (
            <p className="mt-4 max-w-xl text-xs font-semibold uppercase tracking-[0.08em] text-[#CBD5E1] sm:text-sm md:text-[15px]">
              {subtitleText}
            </p>
          )}

          {/* Three Emerald Checkmarks */}
          {checkClaims.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#CBD5E1] sm:text-sm">
              {checkClaims.map((claim, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 shrink-0 text-[#10B981]" strokeWidth={3} />
                  <span>{claim.text}</span>
                </div>
              ))}
            </div>
          )}

          {/* Contact & TikTok Line */}
          <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium tracking-wide text-[#CBD5E1]/80">
            <span>
              {(settings?.hero_tagline_line || "").trim() ||
                `WhatsApp / Text: ${settings.phone_display}`}
            </span>
            <span aria-hidden="true">&bull;</span>
            <a
              href={previewMode ? undefined : tiktokHref}
              target={previewMode ? undefined : "_blank"}
              rel={previewMode ? undefined : "noopener noreferrer"}
              onClick={previewMode ? (e) => e.preventDefault() : undefined}
              className="font-semibold text-[#10B981] transition-colors hover:text-[#34D399] hover:underline"
            >
              TikTok: {socialHandle}
            </a>
          </p>

          {/* Dual CTA Buttons */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href={previewMode ? undefined : "#inventory"}
              onClick={previewMode ? (e) => e.preventDefault() : undefined}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#059669] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-950/60 transition-all hover:bg-[#047857] active:scale-[0.99]"
            >
              <span>Browse Current Inventory</span>
              <ArrowRight className="h-4 w-4" />
            </a>

            <a
              href={previewMode ? undefined : whatsappHref}
              target={previewMode ? undefined : "_blank"}
              rel={previewMode ? undefined : "noopener noreferrer"}
              onClick={previewMode ? (e) => e.preventDefault() : undefined}
              className="inline-flex items-center justify-center gap-2.5 rounded-lg border border-[#10B981]/40 bg-[#121920]/85 px-5 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition-all hover:border-[#10B981] hover:bg-[#162029]"
            >
              <WhatsAppIcon className="h-4 w-4 text-[#10B981]" />
              <span>WhatsApp: {settings.phone_display}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

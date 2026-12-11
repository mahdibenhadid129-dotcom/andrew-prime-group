"use client";

import { useState } from "react";
import { ArrowRight, Check, Star } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { buildWhatsAppUrl } from "@/lib/sanitize";
import { WhatsAppIcon } from "./WhatsAppIcon";

interface HeroSectionProps {
  settings: SiteSettings;
  previewMode?: boolean;
}

export function HeroSection({ settings, previewMode = false }: HeroSectionProps) {
  const [bgFailed, setBgFailed] = useState(false);

  const whatsappHref = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Hello ${settings.dealership_name}, I'm interested in browsing your vehicles and financing options.`
  );

  const badgeParts: string[] = [];
  if (settings.claim_verified_business_visible && settings.claim_verified_business_text.trim()) {
    badgeParts.push(settings.claim_verified_business_text.trim().toUpperCase());
  }
  if (
    settings.claim_excellence_guaranteed_visible &&
    settings.claim_excellence_guaranteed_text.trim()
  ) {
    badgeParts.push(settings.claim_excellence_guaranteed_text.trim().toUpperCase());
  }

  const checkClaims = [
    {
      visible: settings.claim_down_payments_visible,
      text: settings.claim_down_payments_text,
    },
    {
      visible: settings.claim_fast_deals_visible,
      text: settings.claim_fast_deals_text,
    },
    {
      visible: settings.claim_immediate_pickup_visible,
      text: settings.claim_immediate_pickup_text,
    },
  ].filter((c) => c.visible && c.text.trim().length > 0);

  const subtitleText = [
    settings.hero_subtitle.trim(),
    settings.claim_easy_approval_visible && settings.claim_easy_approval_text.trim()
      ? settings.claim_easy_approval_text.trim().toUpperCase()
      : "",
  ]
    .filter(Boolean)
    .join(" • ");

  return (
    <section
      id={previewMode ? undefined : "home"}
      className={`relative overflow-hidden bg-[#090D16] ${
        previewMode ? "rounded-2xl border border-white/10" : ""
      }`}
    >
      {/* Background Showroom Image */}
      <div className="absolute inset-0 z-0">
        {!bgFailed && settings.hero_bg_url ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={settings.hero_bg_url}
            alt="Andrew Prime Group Luxury Showroom"
            className="h-full w-full object-cover object-center"
            onError={() => setBgFailed(true)}
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[#090D16] via-[#111C33] to-[#1E293B]" />
        )}

        {/* Deep Luxury Gradient Overlays matching the mockup */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#090D16] via-[#090D16]/85 to-[#090D16]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090D16] via-transparent to-[#090D16]/40" />
      </div>

      {/* Hero Content */}
      <div
        className={`relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 ${
          previewMode ? "py-8 sm:py-10" : "pb-20 pt-12 sm:pb-24 sm:pt-16 lg:pb-28 lg:pt-20"
        }`}
      >
        <div className="max-w-2xl">
          {/* Verified Business Badge */}
          {badgeParts.length > 0 && (
            <div className="mb-5 inline-flex max-w-full items-center gap-2 rounded-full border border-[#EF4444]/40 bg-[#450A0A]/75 px-3.5 py-1.5 backdrop-blur-sm">
              <Star className="h-3 w-3 shrink-0 fill-[#EF4444] text-[#EF4444]" />
              <span className="truncate text-[10px] font-bold tracking-[0.14em] text-slate-100 sm:text-xs">
                {badgeParts.join(" • ")}
              </span>
              <Star className="h-3 w-3 shrink-0 fill-[#EF4444] text-[#EF4444]" />
            </div>
          )}

          {/* Stacked Bold Headline */}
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
              <span className="text-[#EF4444]">{settings.hero_headline_accent}</span>
            </span>
          </h1>

          {/* Subtitle */}
          {subtitleText && (
            <p className="mt-4 max-w-xl text-xs font-semibold uppercase tracking-[0.08em] text-slate-200 sm:text-sm md:text-[15px]">
              {subtitleText}
            </p>
          )}

          {/* Emerald Checkmark Claims */}
          {checkClaims.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-200 sm:text-sm">
              {checkClaims.map((claim, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 shrink-0 text-[#10B981]" strokeWidth={3} />
                  <span>{claim.text}</span>
                </div>
              ))}
            </div>
          )}

          {/* Contact Tagline Line */}
          {settings.hero_tagline_line.trim() && (
            <p className="mt-4 text-xs font-medium tracking-wide text-slate-400">
              {settings.hero_tagline_line}
              {settings.claim_warranty_visible && settings.claim_warranty_text.trim()
                ? ` • ${settings.claim_warranty_text}`
                : ""}
            </p>
          )}

          {/* Primary CTA Buttons */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href={previewMode ? undefined : "#inventory"}
              onClick={previewMode ? (e) => e.preventDefault() : undefined}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#DC2626] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-950/50 transition-all hover:bg-[#EF4444] active:scale-[0.99]"
            >
              <span>Browse Current Inventory</span>
              <ArrowRight className="h-4 w-4" />
            </a>

            <a
              href={previewMode ? undefined : whatsappHref}
              target={previewMode ? undefined : "_blank"}
              rel={previewMode ? undefined : "noopener noreferrer"}
              onClick={previewMode ? (e) => e.preventDefault() : undefined}
              className="inline-flex items-center justify-center gap-2.5 rounded-lg border border-white/20 bg-[#111827]/85 px-5 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition-all hover:border-[#10B981]/60 hover:bg-[#162033]"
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

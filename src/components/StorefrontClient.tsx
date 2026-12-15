"use client";

import { useMemo, useState } from "react";
import {
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import type { SiteSettings, Testimonial, Vehicle } from "@/lib/types";
import { buildSmsHref, buildTikTokUrl, buildWhatsAppUrl } from "@/lib/sanitize";
import { BrandLogo } from "./BrandLogo";
import { Header } from "./Header";
import { HeroSection } from "./HeroSection";
import { LeadForm } from "./LeadForm";
import { SearchBar, type SearchFilters } from "./SearchBar";
import { VehicleCard } from "./VehicleCard";
import { VehicleDetailModal } from "./VehicleDetailModal";
import { WhatsAppIcon } from "./WhatsAppIcon";

interface StorefrontClientProps {
  settings: SiteSettings;
  vehicles: Vehicle[];
  testimonials: Testimonial[];
}

export function StorefrontClient({
  settings,
  vehicles = [],
  testimonials = [],
}: StorefrontClientProps) {
  const safeVehicles = Array.isArray(vehicles) ? vehicles : [];
  const safeTestimonials = Array.isArray(testimonials) ? testimonials : [];

  const [filters, setFilters] = useState<SearchFilters>({
    maxPrice: "",
    query: "",
    year: "",
  });
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  const hasTestimonials = safeTestimonials.length > 0;

  const hasActiveFilters = Boolean(
    filters.maxPrice.trim() || filters.query.trim() || filters.year.trim()
  );

  // Real working filter logic across full inventory
  const filteredVehicles = useMemo(() => {
    const maxPriceVal = filters.maxPrice.trim() ? Number(filters.maxPrice) : null;
    const queryVal = filters.query.trim().toLowerCase();
    const yearVal = filters.year.trim() ? Number(filters.year) : null;

    return safeVehicles.filter((v) => {
      if (maxPriceVal !== null && Number.isFinite(maxPriceVal) && maxPriceVal > 0) {
        if ((v.full_price ?? 0) > maxPriceVal) return false;
      }
      if (queryVal) {
        const haystack =
          `${v.name || ""} ${v.make || ""} ${v.model || ""} ${v.specs_line || ""}`.toLowerCase();
        if (!haystack.includes(queryVal)) return false;
      }
      if (yearVal !== null && Number.isFinite(yearVal) && yearVal > 0) {
        if (v.year !== yearVal) return false;
      }
      return true;
    });
  }, [safeVehicles, filters]);

  const featuredVehicles = useMemo(() => {
    const featured = safeVehicles.filter((v) => v.is_featured);
    return featured.length > 0 ? featured : safeVehicles.slice(0, 4);
  }, [safeVehicles]);

  const remainingVehicles = useMemo(() => {
    const featuredIds = new Set(featuredVehicles.map((v) => v.id));
    return safeVehicles.filter((v) => !featuredIds.has(v.id));
  }, [safeVehicles, featuredVehicles]);

  // Special Deals: Lowest-down-payment available vehicles
  const specialDeals = useMemo(() => {
    return [...safeVehicles]
      .filter((v) => v.status !== "sold")
      .sort(
        (a, b) =>
          (a.down_payment ?? 0) - (b.down_payment ?? 0) ||
          (a.full_price ?? 0) - (b.full_price ?? 0)
      )
      .slice(0, 4);
  }, [safeVehicles]);

  const handleSearchSubmit = () => {
    const el = document.getElementById("inventory");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleResetFilters = () => {
    setFilters({ maxPrice: "", query: "", year: "" });
  };

  const whatsappHref = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Hello ${settings.dealership_name}, I'd like to speak with your team about purchasing a vehicle.`
  );
  const smsHref = buildSmsHref(settings.phone_tel);
  const tiktokHref = buildTikTokUrl(settings.social_handle);
  const socialHandle = settings.social_handle?.trim() || "@micheals.auto.sal4";

  const trustPillars = [
    {
      icon: ShieldCheck,
      title: "Clean Title & Inspected",
      description:
        "Every pre-owned sedan and pickup truck is handpicked and thoroughly checked so it is ready to drive home with confidence.",
    },
    {
      icon: Award,
      title: "Limited Budget Friendly",
      description:
        "Honest, straightforward pricing with low down payments starting at $300 and zero surprise fees.",
    },
    {
      icon: Clock,
      title: "Fast & Easy Approval",
      description:
        "Simple, transparent financing designed for everyday drivers — get approved quickly and pick up the same day.",
    },
    {
      icon: Truck,
      title: "Ready for Immediate Pickup",
      description:
        "Quality sedans, heavy-duty pickups, and reliable daily drivers kept lot-ready for immediate pickup.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B1014] text-[#CBD5E1]">
      {/* Header */}
      <Header settings={settings} hasTestimonials={hasTestimonials} />

      <main>
        {/* Hero */}
        <HeroSection settings={settings} />

        {/* Floating 3-Column Search Bar */}
        <SearchBar
          filters={filters}
          onChange={setFilters}
          onSearchSubmit={handleSearchSubmit}
          onReset={handleResetFilters}
          hasActiveFilters={hasActiveFilters}
          matchCount={filteredVehicles.length}
        />

        {/* FEATURED DEALS & FULL INVENTORY */}
        <section id="inventory" className="scroll-mt-24 py-14 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Section Header matching Micheal's Auto Sales mockup */}
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-2xl font-extrabold uppercase tracking-tight text-white sm:text-3xl lg:text-4xl">
                {hasActiveFilters ? (
                  <>
                    SEARCH RESULTS —{" "}
                    <span className="text-[#10B981]">
                      {filteredVehicles.length} FOUND
                    </span>
                  </>
                ) : (
                  <>
                    FEATURED DEALS — READY TO DRIVE{" "}
                    <span className="text-[#10B981]">TODAY</span>
                  </>
                )}
              </h2>
              <p className="mt-2.5 text-sm text-[#CBD5E1]/80 sm:text-base">
                {hasActiveFilters
                  ? "Filtered from our inspected inventory based on your price, make/model, and year criteria."
                  : "Handpicked quality vehicles for a limited budget with low down payments"}
              </p>
            </div>

            {hasActiveFilters ? (
              filteredVehicles.length > 0 ? (
                <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {filteredVehicles.map((vehicle) => (
                    <VehicleCard
                      key={vehicle.id}
                      vehicle={vehicle}
                      settings={settings}
                      onSelect={setSelectedVehicle}
                    />
                  ))}
                </div>
              ) : (
                <div className="mx-auto mt-10 max-w-xl rounded-2xl border border-[#1E293B] bg-[#121920] p-8 text-center">
                  <h3 className="text-lg font-bold text-white">No exact matches found</h3>
                  <p className="mt-2 text-sm text-[#CBD5E1]/80">
                    Try adjusting your maximum price, make/model, or year — or message us directly on
                    WhatsApp and we&apos;ll help match you with the right vehicle.
                  </p>
                  <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="rounded-lg bg-[#059669] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#047857]"
                    >
                      Show All Inventory
                    </button>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#10B981]/50 bg-[#10B981]/15 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#10B981]/25"
                    >
                      <WhatsAppIcon className="h-4 w-4 text-[#10B981]" />
                      <span>Ask on WhatsApp</span>
                    </a>
                  </div>
                </div>
              )
            ) : (
              <>
                {/* Featured 4-column grid */}
                <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {featuredVehicles.map((vehicle) => (
                    <VehicleCard
                      key={vehicle.id}
                      vehicle={vehicle}
                      settings={settings}
                      onSelect={setSelectedVehicle}
                    />
                  ))}
                </div>

                {/* Full Inventory Continuation */}
                {remainingVehicles.length > 0 && (
                  <div className="mt-14 border-t border-[#1E293B] pt-12">
                    <div className="mb-8 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-end">
                      <div>
                        <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#10B981]">
                          Complete Lot Selection
                        </span>
                        <h3 className="mt-1 text-xl font-extrabold uppercase tracking-tight text-white sm:text-2xl">
                          More Affordable Vehicles Available
                        </h3>
                      </div>
                      <span className="text-xs font-semibold text-slate-400">
                        {safeVehicles.length} total vehicles in inventory
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                      {remainingVehicles.map((vehicle) => (
                        <VehicleCard
                          key={vehicle.id}
                          vehicle={vehicle}
                          settings={settings}
                          onSelect={setSelectedVehicle}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* SPECIAL DEALS — Lowest Down Payment Picks */}
        {specialDeals.length > 0 && (
          <section
            id="special-deals"
            className="scroll-mt-24 border-y border-[#1E293B] bg-[#0E151B] py-14 sm:py-16 lg:py-20"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="mx-auto max-w-3xl text-center">
                <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#D97706]/50 bg-[#78350F]/30 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#FDE68A]">
                  <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
                  <span>Lowest Down Payment Picks</span>
                </div>
                <h2 className="text-2xl font-extrabold uppercase tracking-tight text-white sm:text-3xl lg:text-4xl">
                  SPECIAL <span className="text-[#10B981]">DEALS</span>
                </h2>
                <p className="mt-2.5 text-sm text-[#CBD5E1]/80 sm:text-base">
                  Drive home sooner with our lowest down-payment vehicles — clean titles and ready
                  for immediate pickup.
                </p>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {specialDeals.map((vehicle) => (
                  <VehicleCard
                    key={`deal-${vehicle.id}`}
                    vehicle={vehicle}
                    settings={settings}
                    onSelect={setSelectedVehicle}
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* FINANCING / EASY APPROVAL */}
        <section id="financing" className="scroll-mt-24 py-14 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-start gap-8 rounded-3xl border border-[#1E293B] bg-gradient-to-br from-[#121920] via-[#0E161C] to-[#0B1014] p-6 shadow-2xl sm:p-8 lg:grid-cols-12 lg:gap-10 lg:p-12">
              <div className="lg:col-span-5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D97706]/50 bg-[#78350F]/30 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#FDE68A]">
                  Limited Budget Friendly
                </span>
                <h2 className="mt-4 text-2xl font-extrabold uppercase tracking-tight text-white sm:text-3xl lg:text-4xl">
                  EASY FINANCING{" "}
                  <span className="block text-[#10B981]">GET APPROVED TODAY</span>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
                  Complete our quick pre-approval form in under 60 seconds. Fast, transparent terms
                  built for real budgets so you can drive home without the hassle.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-slate-200">
                  {settings.claim_down_payments_visible && settings.claim_down_payments_text && (
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
                      <span>{settings.claim_down_payments_text}</span>
                    </li>
                  )}
                  {settings.claim_easy_approval_visible && settings.claim_easy_approval_text && (
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
                      <span>{settings.claim_easy_approval_text}</span>
                    </li>
                  )}
                  {settings.claim_immediate_pickup_visible &&
                    settings.claim_immediate_pickup_text && (
                      <li className="flex items-center gap-2.5">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
                        <span>{settings.claim_immediate_pickup_text}</span>
                      </li>
                    )}
                  {settings.claim_warranty_visible && settings.claim_warranty_text && (
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
                      <span>{settings.claim_warranty_text}</span>
                    </li>
                  )}
                </ul>

                <p className="mt-6 text-[11px] leading-relaxed text-slate-400">
                  {settings.disclaimer_text}
                </p>
              </div>

              <div className="rounded-2xl border border-[#1E293B] bg-[#0B1014]/90 p-5 sm:p-6 lg:col-span-7">
                <LeadForm
                  settings={settings}
                  source="financing"
                  submitLabel="Get Pre-Approved Now"
                />
              </div>
            </div>
          </div>
        </section>

        {/* TESTIMONIALS — Shown only when real owner-added testimonials exist */}
        {hasTestimonials && (
          <section
            id="testimonials"
            className="scroll-mt-24 border-t border-[#1E293B] bg-[#0E151B] py-14 sm:py-16 lg:py-20"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="mx-auto max-w-3xl text-center">
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#10B981]">
                  Verified Drivers
                </span>
                <h2 className="mt-2 text-2xl font-extrabold uppercase tracking-tight text-white sm:text-3xl lg:text-4xl">
                  CUSTOMER <span className="text-[#10B981]">TESTIMONIALS</span>
                </h2>
                <p className="mt-2.5 text-sm text-[#CBD5E1]/80 sm:text-base">
                  Real experiences shared by drivers who chose {settings.dealership_name}.
                </p>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {safeTestimonials.map((t) => {
                  const stars = Math.min(5, Math.max(1, Math.round(Number(t.rating) || 5)));
                  return (
                    <blockquote
                      key={t.id}
                      className="flex h-full flex-col rounded-2xl border border-[#1E293B] bg-[#121920] p-6 shadow-lg"
                    >
                      <div className="flex items-center gap-1 text-[#F59E0B]">
                        {Array.from({ length: stars }).map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-[#F59E0B]" />
                        ))}
                      </div>

                      <p className="mt-4 flex-1 text-sm leading-relaxed text-[#CBD5E1]">
                        &ldquo;{t.quote}&rdquo;
                      </p>

                      <footer className="mt-5 border-t border-[#1E293B] pt-4">
                        <div className="text-sm font-bold text-white">{t.customer_name}</div>
                        {(t.vehicle_purchased || t.location) && (
                          <div className="mt-0.5 text-xs text-slate-400">
                            {[t.vehicle_purchased, t.location].filter(Boolean).join(" • ")}
                          </div>
                        )}
                      </footer>
                    </blockquote>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* ABOUT US */}
        <section
          id="about"
          className="scroll-mt-24 border-t border-[#1E293B] py-14 sm:py-16 lg:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#10B981]">
                Why Choose {settings.dealership_name}
              </span>
              <h2 className="mt-2 text-2xl font-extrabold uppercase tracking-tight text-white sm:text-3xl lg:text-4xl">
                AFFORDABLE QUALITY &amp; <span className="text-[#10B981]">HONEST DEALS</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]/80 sm:text-base">
                We specialize in reliable, budget-friendly pre-owned sedans and heavy-duty pickup
                trucks with low down payments and fast, transparent financing so you can drive home
                today.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {trustPillars.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="flex h-full flex-col rounded-2xl border border-[#1E293B] bg-[#121920] p-6 transition-colors hover:border-[#10B981]/45"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#059669]/20 text-[#10B981]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-base font-extrabold text-white">{pillar.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]/80">
                      {pillar.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CONTACT US — WhatsApp & Text Us Luxury Cards + TikTok Strip */}
        <section
          id="contact"
          className="scroll-mt-24 border-t border-[#1E293B] bg-[#0E151B] py-14 sm:py-16 lg:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#10B981]">
                Direct Dealership Support
              </span>
              <h2 className="mt-2 text-2xl font-extrabold uppercase tracking-tight text-white sm:text-3xl lg:text-4xl">
                CONTACT <span className="text-[#10B981]">US</span>
              </h2>
              <p className="mt-2.5 text-sm text-[#CBD5E1]/80 sm:text-base">
                Message us directly via WhatsApp or SMS text for instant availability, walkaround
                videos, and same-day pickup scheduling.
              </p>
            </div>

            <div className="mx-auto mt-10 grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
              {/* WhatsApp Card */}
              <div className="flex flex-col rounded-2xl border border-[#10B981]/35 bg-[#121920] p-6 shadow-xl sm:p-7">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#10B981]/15 text-[#10B981]">
                  <WhatsAppIcon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-xl font-extrabold text-white">WhatsApp Direct</h3>
                <p className="mt-2 text-sm text-[#CBD5E1]/80">
                  Fastest way to request photos, confirm down payment options, or hold a vehicle
                  before pickup.
                </p>
                <div className="mt-4 text-lg font-extrabold text-white">
                  {settings.phone_display}
                </div>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl border border-[#10B981]/50 bg-[#10B981]/15 px-5 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-[#10B981]/25"
                >
                  <WhatsAppIcon className="h-4 w-4 text-[#10B981]" />
                  <span>Message on WhatsApp</span>
                </a>
              </div>

              {/* Text Us (SMS) Card */}
              <div className="flex flex-col rounded-2xl border border-[#059669]/45 bg-[#121920] p-6 shadow-xl sm:p-7">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#059669]/20 text-[#10B981]">
                  <MessageSquare className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-xl font-extrabold text-white">Text Us Today</h3>
                <p className="mt-2 text-sm text-[#CBD5E1]/80">
                  Send a quick SMS directly to {settings.dealership_name} for immediate answers on
                  any car or pickup truck on our lot.
                </p>
                <div className="mt-4 text-lg font-extrabold text-white">
                  {settings.phone_display}
                </div>
                <a
                  href={smsHref}
                  className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#059669] px-5 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-[#047857]"
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>Text Us: {settings.phone_display}</span>
                </a>
              </div>
            </div>

            {/* TikTok Showcase Strip */}
            <div className="mx-auto mt-6 flex max-w-4xl flex-col items-center justify-between gap-3 rounded-xl border border-[#1E293B] bg-[#121920] px-6 py-4 text-center sm:flex-row sm:text-left">
              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-[#F59E0B]">
                  Follow Fresh Lot Arrivals on TikTok
                </span>
                <a
                  href={tiktokHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-bold text-white transition-colors hover:text-[#10B981]"
                >
                  <span>TikTok: {socialHandle}</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#10B981]" />
                </a>
              </div>
              <span className="text-xs font-medium text-slate-400">
                {settings.tagline}
              </span>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Footer matching Micheal's Auto Sales mockup */}
      <footer className="border-t border-[#1E293B] bg-[#080C0F] py-10">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <BrandLogo
              logoUrl={settings.logo_url}
              dealershipName={settings.dealership_name}
              size="sm"
            />
            <div className="text-center sm:text-left">
              <div className="text-sm font-extrabold tracking-wider text-white">
                {settings.dealership_name}
              </div>
              <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#CBD5E1]/75">
                {settings.tagline}
              </div>
            </div>
          </div>

          <p className="mt-5 text-xs font-medium text-[#CBD5E1] sm:text-sm">
            &copy; Micheal&apos;s Auto Sales &bull; Affordable Used Cars &bull; WhatsApp / Text:{" "}
            <a href={smsHref} className="text-white transition-colors hover:text-[#10B981]">
              {settings.phone_display}
            </a>{" "}
            &bull;{" "}
            <a
              href={tiktokHref}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#10B981] transition-colors hover:text-[#34D399] hover:underline"
            >
              {socialHandle}
            </a>{" "}
            &bull; Verified Business
          </p>

          <p className="mx-auto mt-3 max-w-3xl text-[11px] leading-relaxed text-slate-500">
            {settings.disclaimer_text}
          </p>
        </div>
      </footer>

      {/* Mobile-Friendly Vehicle Detail Modal */}
      <VehicleDetailModal
        vehicle={selectedVehicle}
        settings={settings}
        onClose={() => setSelectedVehicle(null)}
      />
    </div>
  );
}

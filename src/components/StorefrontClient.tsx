"use client";

import { useMemo, useState } from "react";
import {
  Award,
  CheckCircle2,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  Wrench,
} from "lucide-react";
import type { SiteSettings, Testimonial, Vehicle } from "@/lib/types";
import { buildTelHref, buildWhatsAppUrl } from "@/lib/sanitize";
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

function matchesYearFilter(vehicleYear: number, rawInput: string): boolean {
  const trimmed = rawInput.trim();
  if (!trimmed) return true;

  // Support range like "1955 - 1979" or "1965-1970"
  const rangeMatch = trimmed.match(/^(\d{4})\s*[-–]\s*(\d{4})$/);
  if (rangeMatch) {
    const start = Number(rangeMatch[1]);
    const end = Number(rangeMatch[2]);
    const low = Math.min(start, end);
    const high = Math.max(start, end);
    return vehicleYear >= low && vehicleYear <= high;
  }

  // Support exact 4-digit year or partial year prefix
  const exactNum = Number(trimmed);
  if (Number.isFinite(exactNum) && trimmed.length === 4) {
    return vehicleYear === exactNum;
  }
  return String(vehicleYear).includes(trimmed);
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

  // Real working filter logic across full classic inventory
  const filteredVehicles = useMemo(() => {
    const maxPriceVal = filters.maxPrice.trim() ? Number(filters.maxPrice) : null;
    const queryVal = filters.query.trim().toLowerCase();

    return safeVehicles.filter((v) => {
      if (maxPriceVal !== null && Number.isFinite(maxPriceVal) && maxPriceVal > 0) {
        if ((v.full_price ?? 0) > maxPriceVal) return false;
      }
      if (queryVal) {
        const haystack =
          `${v.name || ""} ${v.make || ""} ${v.model || ""} ${v.specs_line || ""} ${v.engine || ""}`.toLowerCase();
        if (!haystack.includes(queryVal)) return false;
      }
      if (filters.year.trim()) {
        if (!matchesYearFilter(v.year, filters.year)) return false;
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

  // Special Deals: Lowest-down-payment available classics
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
    `Hello ${settings.dealership_name}, I'd like details on your collector classics and financing options.`
  );
  const telHref = buildTelHref(settings.phone_tel);
  const emailAddress = settings.email?.trim() || "carlosclassicmotors@gmail.com";
  const emailHref = `mailto:${emailAddress}`;
  const socialHandle = settings.social_handle?.trim() || "@carlosclassicmotors";

  const trustPillars = [
    {
      icon: Wrench,
      title: "Certified Restorations",
      description:
        "Every muscle car and vintage legend is vetted for body integrity, matching-era V8 performance, chrome trim, and showroom-grade presentation.",
    },
    {
      icon: ShieldCheck,
      title: "Verified Provenance",
      description:
        "Clean titles, transparent mechanical walkarounds, and cold-start videos provided directly over WhatsApp before you commit.",
    },
    {
      icon: Truck,
      title: "Nationwide Enclosed Delivery",
      description:
        "White-glove, fully insured enclosed carrier transport from our gallery floor straight to your garage anywhere in the United States.",
    },
    {
      icon: Award,
      title: "Collector Financing Available",
      description:
        "Flexible down payments starting from $1,500 and tailored classic installment plans built for enthusiasts and serious collectors.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#0A0B0D] text-[#CBD5E1]">
      {/* Header */}
      <Header settings={settings} hasTestimonials={hasTestimonials} />

      <main>
        {/* Hero */}
        <HeroSection settings={settings} />

        {/* Floating 3-Column Classic Search Bar */}
        <SearchBar
          filters={filters}
          onChange={setFilters}
          onSearchSubmit={handleSearchSubmit}
          onReset={handleResetFilters}
          hasActiveFilters={hasActiveFilters}
          matchCount={filteredVehicles.length}
        />

        {/* COLLECTOR CLASSICS — READY FOR DELIVERY */}
        <section id="inventory" className="scroll-mt-24 py-14 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Section Header matching Carlos Classic Motors mockup */}
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-2xl font-extrabold uppercase tracking-tight text-[#F8FAFC] sm:text-3xl lg:text-4xl">
                {hasActiveFilters ? (
                  <>
                    SEARCH RESULTS —{" "}
                    <span className="text-[#B91C1C]">
                      {filteredVehicles.length} FOUND
                    </span>
                  </>
                ) : (
                  <>COLLECTOR CLASSICS — READY FOR DELIVERY</>
                )}
              </h2>
              {!hasActiveFilters && (
                <p className="mt-2 text-xs font-extrabold uppercase tracking-[0.18em] text-[#B91C1C] sm:text-sm">
                  AMERICAN MUSCLE &amp; VINTAGE LEGENDS
                </p>
              )}
              <p className="mt-2 text-sm text-[#94A3B8] sm:text-base">
                {hasActiveFilters
                  ? "Filtered from our collector gallery based on your price, make/model, and classic year criteria."
                  : "Handpicked, fully inspected historical classics ready for immediate delivery nationwide"}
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
                <div className="mx-auto mt-10 max-w-xl rounded-2xl border border-[#272B33] bg-[#121418] p-8 text-center">
                  <h3 className="text-lg font-bold text-[#F8FAFC]">No exact matches found</h3>
                  <p className="mt-2 text-sm text-[#94A3B8]">
                    Try adjusting your maximum price, make/model, or classic year range — or message
                    Carlos directly on WhatsApp and we&apos;ll help source your dream build.
                  </p>
                  <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="rounded-lg bg-[#B91C1C] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#991B1B]"
                    >
                      Show All Classics
                    </button>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#16A34A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#15803D]"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      <span>Ask on WhatsApp</span>
                    </a>
                  </div>
                </div>
              )
            ) : (
              <>
                {/* Featured 4-column collector grid */}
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
                  <div className="mt-14 border-t border-[#272B33] pt-12">
                    <div className="mb-8 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-end">
                      <div>
                        <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#B91C1C]">
                          Extended Gallery Collection
                        </span>
                        <h3 className="mt-1 text-xl font-extrabold uppercase tracking-tight text-[#F8FAFC] sm:text-2xl">
                          More Collector Classics Available
                        </h3>
                      </div>
                      <span className="text-xs font-semibold text-[#94A3B8]">
                        {safeVehicles.length} total classics in gallery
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

        {/* SPECIAL DEALS — Collector Highlights */}
        {specialDeals.length > 0 && (
          <section
            id="special-deals"
            className="scroll-mt-24 border-y border-[#272B33] bg-[#0F1115] py-14 sm:py-16 lg:py-20"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="mx-auto max-w-3xl text-center">
                <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#B91C1C]/45 bg-[#2A1215]/75 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#E2E8F0]">
                  <Sparkles className="h-3.5 w-3.5 text-[#DC2626]" />
                  <span>Featured Collector Terms</span>
                </div>
                <h2 className="text-2xl font-extrabold uppercase tracking-tight text-[#F8FAFC] sm:text-3xl lg:text-4xl">
                  SPECIAL <span className="text-[#B91C1C]">DEALS</span>
                </h2>
                <p className="mt-2.5 text-sm text-[#94A3B8] sm:text-base">
                  Iconic restored muscle cars with accessible collector down payments and nationwide
                  enclosed shipping.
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

        {/* FINANCING — Classic & Collector Financing */}
        <section id="financing" className="scroll-mt-24 py-14 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-start gap-8 rounded-3xl border border-[#272B33] bg-gradient-to-br from-[#181B20] via-[#121418] to-[#0A0B0D] p-6 shadow-2xl sm:p-8 lg:grid-cols-12 lg:gap-10 lg:p-12">
              <div className="lg:col-span-5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B91C1C]/45 bg-[#2A1215]/80 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#E2E8F0]">
                  Collector Financing Available
                </span>
                <h2 className="mt-4 text-2xl font-extrabold uppercase tracking-tight text-[#F8FAFC] sm:text-3xl lg:text-4xl">
                  CLASSIC CAR FINANCING{" "}
                  <span className="block text-[#B91C1C]">DRIVE HISTORY TODAY</span>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
                  Reserve your classic muscle car with straightforward down payments and tailored
                  installment options. Submit your details and Carlos will walk you through every
                  step personally.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-[#E2E8F0]">
                  {settings.claim_down_payments_visible && settings.claim_down_payments_text && (
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#DC2626]" />
                      <span>{settings.claim_down_payments_text}</span>
                    </li>
                  )}
                  {settings.claim_fast_deals_visible && settings.claim_fast_deals_text && (
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#DC2626]" />
                      <span>{settings.claim_fast_deals_text}</span>
                    </li>
                  )}
                  {settings.claim_immediate_pickup_visible &&
                    settings.claim_immediate_pickup_text && (
                      <li className="flex items-center gap-2.5">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#DC2626]" />
                        <span>{settings.claim_immediate_pickup_text}</span>
                      </li>
                    )}
                  {settings.claim_easy_approval_visible && settings.claim_easy_approval_text && (
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#DC2626]" />
                      <span>{settings.claim_easy_approval_text}</span>
                    </li>
                  )}
                </ul>

                <p className="mt-6 text-[11px] leading-relaxed text-[#94A3B8]">
                  {settings.disclaimer_text}
                </p>
              </div>

              <div className="rounded-2xl border border-[#272B33] bg-[#0A0B0D]/90 p-5 sm:p-6 lg:col-span-7">
                <LeadForm
                  settings={settings}
                  source="financing"
                  submitLabel="Apply for Collector Financing"
                />
              </div>
            </div>
          </div>
        </section>

        {/* TESTIMONIALS — Shown only when owner publishes real collector reviews */}
        {hasTestimonials && (
          <section
            id="testimonials"
            className="scroll-mt-24 border-t border-[#272B33] bg-[#0F1115] py-14 sm:py-16 lg:py-20"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="mx-auto max-w-3xl text-center">
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#B91C1C]">
                  Verified Collectors
                </span>
                <h2 className="mt-2 text-2xl font-extrabold uppercase tracking-tight text-[#F8FAFC] sm:text-3xl lg:text-4xl">
                  COLLECTOR <span className="text-[#B91C1C]">TESTIMONIALS</span>
                </h2>
                <p className="mt-2.5 text-sm text-[#94A3B8] sm:text-base">
                  Real stories from enthusiasts who brought home a legend from{" "}
                  {settings.dealership_name}.
                </p>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {safeTestimonials.map((t) => {
                  const stars = Math.min(5, Math.max(1, Math.round(Number(t.rating) || 5)));
                  return (
                    <blockquote
                      key={t.id}
                      className="flex h-full flex-col rounded-2xl border border-[#272B33] bg-[#121418] p-6 shadow-lg"
                    >
                      <div className="flex items-center gap-1 text-amber-400">
                        {Array.from({ length: stars }).map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-amber-400" />
                        ))}
                      </div>

                      <p className="mt-4 flex-1 text-sm leading-relaxed text-[#CBD5E1]">
                        &ldquo;{t.quote}&rdquo;
                      </p>

                      <footer className="mt-5 border-t border-[#272B33] pt-4">
                        <div className="text-sm font-bold text-[#F8FAFC]">{t.customer_name}</div>
                        {(t.vehicle_purchased || t.location) && (
                          <div className="mt-0.5 text-xs text-[#94A3B8]">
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

        {/* ABOUT CARLOS */}
        <section
          id="about"
          className="scroll-mt-24 border-t border-[#272B33] py-14 sm:py-16 lg:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#B91C1C]">
                Heritage &amp; Craftsmanship
              </span>
              <h2 className="mt-2 text-2xl font-extrabold uppercase tracking-tight text-[#F8FAFC] sm:text-3xl lg:text-4xl">
                ABOUT <span className="text-[#B91C1C]">CARLOS</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
                {settings.dealership_name} curates golden-era American muscle cars and investment-grade
                classics from 1955 to 1979 — backed by certified restorations, transparent deals,
                and insured nationwide enclosed delivery.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {trustPillars.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="flex h-full flex-col rounded-2xl border border-[#272B33] bg-[#121418] p-6 transition-colors hover:border-[#94A3B8]/50"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#B91C1C]/35 bg-[#B91C1C]/15 text-[#DC2626]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-base font-extrabold text-[#F8FAFC]">{pillar.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                      {pillar.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CONTACT US — WhatsApp & Email Luxury Cards */}
        <section
          id="contact"
          className="scroll-mt-24 border-t border-[#272B33] bg-[#0F1115] py-14 sm:py-16 lg:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#B91C1C]">
                Direct Collector Concierge
              </span>
              <h2 className="mt-2 text-2xl font-extrabold uppercase tracking-tight text-[#F8FAFC] sm:text-3xl lg:text-4xl">
                CONTACT <span className="text-[#B91C1C]">US</span>
              </h2>
              <p className="mt-2.5 text-sm text-[#94A3B8] sm:text-base">
                Send us a WhatsApp message, email, or phone call for undercarriage photos, engine
                bay videos, and enclosed shipping quotes nationwide.
              </p>
            </div>

            <div className="mx-auto mt-10 grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
              {/* WhatsApp Card */}
              <div className="flex flex-col rounded-2xl border border-[#272B33] bg-[#121418] p-6 shadow-xl sm:p-7">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#16A34A]/15 text-[#22C55E]">
                  <WhatsAppIcon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-xl font-extrabold text-[#F8FAFC]">WhatsApp Direct</h3>
                <p className="mt-2 text-sm text-[#94A3B8]">
                  Message Carlos directly for cold-start clips, restoration records, and instant
                  availability on any classic in our gallery.
                </p>
                <div className="mt-4 text-lg font-extrabold text-[#F8FAFC]">
                  {settings.phone_display}
                </div>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-5 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-[#15803D]"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>WhatsApp: {settings.phone_display}</span>
                </a>
              </div>

              {/* Email Us Card */}
              <div className="flex flex-col rounded-2xl border border-[#B91C1C]/40 bg-[#121418] p-6 shadow-xl sm:p-7">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#B91C1C]/20 text-[#DC2626]">
                  <Mail className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-xl font-extrabold text-[#F8FAFC]">Email Our Gallery</h3>
                <p className="mt-2 text-sm text-[#94A3B8]">
                  Request full build sheets, collector financing proposals, or nationwide enclosed
                  carrier quotes directly by email.
                </p>
                <div className="mt-4 truncate text-base font-extrabold text-[#F8FAFC] sm:text-lg">
                  {emailAddress}
                </div>
                <a
                  href={emailHref}
                  className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#B91C1C] px-5 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-[#991B1B]"
                >
                  <Mail className="h-4 w-4" />
                  <span>Email Us</span>
                </a>
              </div>
            </div>

            {/* Direct Phone & Social Handle Strip */}
            <div className="mx-auto mt-6 flex max-w-4xl flex-col items-center justify-between gap-3 rounded-xl border border-[#272B33] bg-[#121418] px-6 py-4 text-center sm:flex-row sm:text-left">
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 shrink-0 text-[#DC2626]" />
                <div>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                    Call or Text Anytime
                  </span>
                  <a
                    href={telHref}
                    className="text-sm font-bold text-[#F8FAFC] transition-colors hover:text-[#DC2626]"
                  >
                    {settings.phone_display}
                  </a>
                </div>
              </div>
              <span className="text-xs font-medium text-[#94A3B8]">
                {socialHandle} &bull; {settings.tagline}
              </span>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Heritage Footer matching mockup */}
      <footer className="border-t border-[#272B33] bg-[#07080A] py-10">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <BrandLogo
              logoUrl={settings.logo_url}
              dealershipName={settings.dealership_name}
              size="sm"
            />
            <div className="text-center sm:text-left">
              <div className="text-sm font-extrabold tracking-wider text-[#F8FAFC]">
                {settings.dealership_name}
              </div>
              <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#94A3B8]">
                {settings.tagline}
              </div>
            </div>
          </div>

          <p className="mt-5 text-xs font-medium text-[#CBD5E1] sm:text-sm">
            &copy; Carlos Classic Motors &bull; Vintage &amp; Muscle Cars &bull; WhatsApp / Call /
            Text:{" "}
            <a href={telHref} className="text-[#F8FAFC] transition-colors hover:text-[#DC2626]">
              {settings.phone_display}
            </a>{" "}
            &bull; {socialHandle} &bull; Verified Classic Dealer
          </p>

          <p className="mx-auto mt-3 max-w-3xl text-[11px] leading-relaxed text-[#64748B]">
            {settings.disclaimer_text}
          </p>
        </div>
      </footer>

      {/* Mobile-Friendly Classic Detail Modal */}
      <VehicleDetailModal
        vehicle={selectedVehicle}
        settings={settings}
        onClose={() => setSelectedVehicle(null)}
      />
    </div>
  );
}

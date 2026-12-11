"use client";

import { useMemo, useState } from "react";
import {
  Award,
  CheckCircle2,
  Clock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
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
        const haystack = `${v.name || ""} ${v.make || ""} ${v.model || ""} ${v.specs_line || ""}`.toLowerCase();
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
  const telHref = buildTelHref(settings.phone_tel);

  const trustPillars = [
    {
      icon: ShieldCheck,
      title: "Multi-Point Inspected",
      description:
        "Every vehicle undergoes a rigorous mechanical, safety, and road-readiness inspection before entering our showroom.",
    },
    {
      icon: Award,
      title: "Excellence & Integrity",
      description:
        "Transparent pricing with zero hidden fees, clear terms up front, and honest guidance from start to finish.",
    },
    {
      icon: Clock,
      title: "Fast Approval & Pickup",
      description:
        "Streamlined verification designed to get you behind the wheel quickly — with immediate pickup or doorstep delivery.",
    },
    {
      icon: Truck,
      title: "Nationwide Delivery Ready",
      description:
        "Whether you pick up in person or schedule insured delivery directly to your city, your vehicle arrives ready to drive.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100">
      {/* Header */}
      <Header settings={settings} hasTestimonials={hasTestimonials} />

      <main>
        {/* Hero */}
        <HeroSection settings={settings} />

        {/* Floating 3-Input Search Bar */}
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
            {/* Section Header matching mockup */}
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-2xl font-extrabold uppercase tracking-tight text-white sm:text-3xl lg:text-4xl">
                {hasActiveFilters ? (
                  <>
                    SEARCH RESULTS –{" "}
                    <span className="text-[#EF4444]">
                      {filteredVehicles.length} FOUND
                    </span>
                  </>
                ) : (
                  <>
                    FEATURED DEALS – READY TO DRIVE{" "}
                    <span className="text-[#EF4444]">TODAY</span>
                  </>
                )}
              </h2>
              <p className="mt-2.5 text-sm text-slate-400 sm:text-base">
                {hasActiveFilters
                  ? "Filtered from our inspected inventory based on your price, make/model, and year criteria."
                  : "Premium inspected vehicles available for immediate pickup or delivery with low down payments"}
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
                <div className="mx-auto mt-10 max-w-xl rounded-2xl border border-white/10 bg-[#111827] p-8 text-center">
                  <h3 className="text-lg font-bold text-white">No exact matches found</h3>
                  <p className="mt-2 text-sm text-slate-400">
                    Try adjusting your maximum price, make/model, or year — or message us directly on
                    WhatsApp and we&apos;ll help locate the right vehicle for you.
                  </p>
                  <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="rounded-lg bg-[#DC2626] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#EF4444]"
                    >
                      Show All Inventory
                    </button>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#10B981] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#059669]"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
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
                  <div className="mt-14 border-t border-white/10 pt-12">
                    <div className="mb-8 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-end">
                      <div>
                        <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#EF4444]">
                          Complete Showroom Selection
                        </span>
                        <h3 className="mt-1 text-xl font-extrabold uppercase tracking-tight text-white sm:text-2xl">
                          More Inspected Vehicles Available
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

        {/* SPECIAL DEALS — Lowest Down Payment Highlights */}
        {specialDeals.length > 0 && (
          <section
            id="special-deals"
            className="scroll-mt-24 border-y border-white/10 bg-[#0D1322] py-14 sm:py-16 lg:py-20"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="mx-auto max-w-3xl text-center">
                <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#EF4444]/35 bg-[#450A0A]/60 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-red-200">
                  <Sparkles className="h-3.5 w-3.5 text-[#EF4444]" />
                  <span>Lowest Down Payment Picks</span>
                </div>
                <h2 className="text-2xl font-extrabold uppercase tracking-tight text-white sm:text-3xl lg:text-4xl">
                  SPECIAL <span className="text-[#EF4444]">DEALS</span>
                </h2>
                <p className="mt-2.5 text-sm text-slate-400 sm:text-base">
                  Drive home sooner with our lowest down-payment inspected vehicles — ready for
                  immediate pickup or delivery.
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

        {/* FINANCING / GET PRE-APPROVED (NO CREDIT NEEDED) */}
        <section id="financing" className="scroll-mt-24 py-14 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-start gap-8 rounded-3xl border border-white/10 bg-gradient-to-br from-[#111827] via-[#0F172A] to-[#090D16] p-6 shadow-2xl sm:p-8 lg:grid-cols-12 lg:gap-10 lg:p-12">
              <div className="lg:col-span-5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#10B981]">
                  Fast & Transparent Process
                </span>
                <h2 className="mt-4 text-2xl font-extrabold uppercase tracking-tight text-white sm:text-3xl lg:text-4xl">
                  GET PRE-APPROVED{" "}
                  <span className="block text-[#EF4444]">(NO CREDIT NEEDED)</span>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                  Complete our quick pre-approval form in under 60 seconds. No complicated
                  paperwork — our specialists review your request personally and confirm pickup or
                  delivery options directly with you.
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

              <div className="rounded-2xl border border-white/10 bg-[#0B1120]/90 p-5 sm:p-6 lg:col-span-7">
                <LeadForm
                  settings={settings}
                  source="financing"
                  submitLabel="Get Pre-Approved Now"
                />
              </div>
            </div>
          </div>
        </section>

        {/* TESTIMONIALS — Strictly hidden unless owner added real reviews */}
        {hasTestimonials && (
          <section
            id="testimonials"
            className="scroll-mt-24 border-t border-white/10 bg-[#0D1322] py-14 sm:py-16 lg:py-20"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="mx-auto max-w-3xl text-center">
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#EF4444]">
                  Verified Drivers
                </span>
                <h2 className="mt-2 text-2xl font-extrabold uppercase tracking-tight text-white sm:text-3xl lg:text-4xl">
                  CUSTOMER <span className="text-[#EF4444]">TESTIMONIALS</span>
                </h2>
                <p className="mt-2.5 text-sm text-slate-400 sm:text-base">
                  Real experiences shared by drivers who chose {settings.dealership_name}.
                </p>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {safeTestimonials.map((t) => {
                  const stars = Math.min(5, Math.max(1, Math.round(Number(t.rating) || 5)));
                  return (
                  <blockquote
                    key={t.id}
                    className="flex h-full flex-col rounded-2xl border border-white/10 bg-[#111827] p-6 shadow-lg"
                  >
                    <div className="flex items-center gap-1 text-amber-400">
                      {Array.from({ length: stars }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-amber-400" />
                      ))}
                    </div>

                    <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-200">
                      &ldquo;{t.quote}&rdquo;
                    </p>

                    <footer className="mt-5 border-t border-white/10 pt-4">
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

        {/* ABOUT US / EXCELLENCE & INTEGRITY */}
        <section
          id="about"
          className="scroll-mt-24 border-t border-white/10 py-14 sm:py-16 lg:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#EF4444]">
                Why Choose {settings.dealership_name}
              </span>
              <h2 className="mt-2 text-2xl font-extrabold uppercase tracking-tight text-white sm:text-3xl lg:text-4xl">
                EXCELLENCE &amp; <span className="text-[#EF4444]">INTEGRITY</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
                Built on trust, mechanical quality, and straightforward deals — we pair
                hand-selected pre-owned vehicles with accessible down payments so you can drive with
                total confidence.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {trustPillars.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="flex h-full flex-col rounded-2xl border border-white/10 bg-[#111827] p-6 transition-colors hover:border-[#EF4444]/40"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DC2626]/15 text-[#EF4444]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-base font-extrabold text-white">{pillar.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">
                      {pillar.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CONTACT US — WhatsApp & Call Luxury Cards */}
        <section
          id="contact"
          className="scroll-mt-24 border-t border-white/10 bg-[#0D1322] py-14 sm:py-16 lg:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#EF4444]">
                Direct Concierge Support
              </span>
              <h2 className="mt-2 text-2xl font-extrabold uppercase tracking-tight text-white sm:text-3xl lg:text-4xl">
                CONTACT <span className="text-[#EF4444]">US</span>
              </h2>
              <p className="mt-2.5 text-sm text-slate-400 sm:text-base">
                Reach our team immediately via WhatsApp, phone call, or email for live availability,
                walkaround videos, and pickup or delivery scheduling.
              </p>
            </div>

            <div className="mx-auto mt-10 grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
              {/* WhatsApp Card */}
              <div className="flex flex-col rounded-2xl border border-[#10B981]/30 bg-[#111827] p-6 shadow-xl sm:p-7">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#10B981]/15 text-[#10B981]">
                  <WhatsAppIcon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-xl font-extrabold text-white">WhatsApp Direct</h3>
                <p className="mt-2 text-sm text-slate-400">
                  Fastest way to request photos, vehicle history, or lock in your down payment and
                  delivery timeline.
                </p>
                <div className="mt-4 text-lg font-extrabold text-white">
                  {settings.phone_display}
                </div>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#10B981] px-5 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-[#059669]"
                  style={{ marginTop: "1.5rem" }}
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>Message on WhatsApp</span>
                </a>
              </div>

              {/* Call Card */}
              <div className="flex flex-col rounded-2xl border border-[#EF4444]/30 bg-[#111827] p-6 shadow-xl sm:p-7">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#DC2626]/15 text-[#EF4444]">
                  <Phone className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-xl font-extrabold text-white">Call or Text Today</h3>
                <p className="mt-2 text-sm text-slate-400">
                  Speak directly with a vehicle specialist at {settings.dealership_name} for
                  immediate assistance.
                </p>
                <div className="mt-4 text-lg font-extrabold text-white">
                  {settings.phone_display}
                </div>
                <a
                  href={telHref}
                  className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-5 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-[#EF4444]"
                  style={{ marginTop: "1.5rem" }}
                >
                  <Phone className="h-4 w-4" />
                  <span>Call {settings.phone_display}</span>
                </a>
              </div>
            </div>

            {/* Email Strip */}
            <div className="mx-auto mt-6 flex max-w-4xl flex-col items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#111827]/70 px-6 py-4 text-center sm:flex-row sm:text-left">
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 shrink-0 text-[#EF4444]" />
                <div>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Official Email
                  </span>
                  <a
                    href={`mailto:${settings.email}`}
                    className="text-sm font-bold text-white hover:text-[#EF4444]"
                  >
                    {settings.email}
                  </a>
                </div>
              </div>
              <span className="text-xs font-medium text-slate-400">
                {settings.social_handle} • {settings.tagline}
              </span>
            </div>
          </div>
        </section>
      </main>

      {/* Footer matching mockup + required disclaimer */}
      <footer className="border-t border-white/10 bg-[#070B13] py-10">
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
              <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-slate-400">
                {settings.tagline}
              </div>
            </div>
          </div>

          <p className="mt-5 text-xs font-medium text-slate-300 sm:text-sm">
            &copy; Andrew Prime Group &bull; Excellence &amp; Integrity &bull; WhatsApp / Call /
            Text:{" "}
            <a href={telHref} className="text-white hover:text-[#EF4444]">
              {settings.phone_display}
            </a>{" "}
            &bull; {settings.social_handle}
            {settings.claim_verified_business_visible ? " • Verified Business" : ""}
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

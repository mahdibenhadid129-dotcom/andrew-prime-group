"use client";

import { useEffect, useState } from "react";
import {
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  Gauge,
  Palette,
  Phone,
  Settings2,
  ShieldCheck,
  X,
} from "lucide-react";
import type { SiteSettings, Vehicle } from "@/lib/types";
import {
  buildTelHref,
  buildVehicleWhatsAppMessage,
  buildWhatsAppUrl,
  formatCurrency,
} from "@/lib/sanitize";
import { LeadForm } from "./LeadForm";
import { WhatsAppIcon } from "./WhatsAppIcon";

interface VehicleDetailModalProps {
  vehicle: Vehicle | null;
  settings: SiteSettings;
  onClose: () => void;
}

export function VehicleDetailModal({
  vehicle,
  settings,
  onClose,
}: VehicleDetailModalProps) {
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setActiveImgIdx(0);
    setFailedUrls({});
  }, [vehicle?.id]);

  useEffect(() => {
    if (!vehicle) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [vehicle, onClose]);

  if (!vehicle) return null;

  const images = vehicle.images?.length ? vehicle.images : [];
  const currentImg = images[activeImgIdx] || "";
  const showMonthly =
    typeof vehicle.monthly_payment === "number" && vehicle.monthly_payment > 0;

  const whatsappHref = buildWhatsAppUrl(
    settings.whatsapp_number,
    buildVehicleWhatsAppMessage(vehicle, settings)
  );
  const telHref = buildTelHref(settings.phone_tel);

  const specs = [
    { label: "Year", value: String(vehicle.year) },
    { label: "Mileage", value: vehicle.mileage || "Verified Low Mileage" },
    { label: "Transmission", value: vehicle.transmission || "Automatic" },
    { label: "Engine", value: vehicle.engine || "Inspected Powertrain" },
    { label: "Drivetrain", value: vehicle.drivetrain || "Standard" },
    { label: "Exterior Color", value: vehicle.exterior_color || "Factory Finish" },
    { label: "Interior Color", value: vehicle.interior_color || "Premium Interior" },
    { label: "VIN", value: vehicle.vin || "Available on Request" },
  ];

  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(vehicle.id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vehicle-modal-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0F172A] shadow-2xl"
      >
        {/* Top Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 bg-[#090D16] px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-[#DC2626]/20 px-2 py-0.5 text-xs font-bold text-[#EF4444]">
                {vehicle.year}
              </span>
              {vehicle.status === "sold" && (
                <span className="rounded bg-[#DC2626] px-2 py-0.5 text-xs font-bold uppercase text-white">
                  SOLD
                </span>
              )}
              {vehicle.status === "pending" && (
                <span className="rounded bg-amber-500 px-2 py-0.5 text-xs font-bold uppercase text-slate-950">
                  PENDING
                </span>
              )}
              {vehicle.status === "available" && (
                <span className="rounded bg-[#10B981]/20 px-2 py-0.5 text-xs font-bold uppercase text-[#10B981]">
                  Available Now
                </span>
              )}
            </div>
            <h2
              id="vehicle-modal-title"
              className="mt-1 truncate text-lg font-extrabold text-white sm:text-xl"
            >
              {vehicle.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close vehicle details"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-[#111827] text-slate-300 transition-colors hover:border-white/30 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-4 sm:p-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Column: Multi-Photo Gallery & Specifications */}
            <div className="space-y-5 lg:col-span-7">
              {/* Main Photo */}
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/10 bg-[#090D16]">
                {currentImg && !failedUrls[currentImg] ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={currentImg}
                    alt={`${vehicle.year} ${vehicle.name} photo ${activeImgIdx + 1}`}
                    className="h-full w-full object-cover"
                    onError={() =>
                      setFailedUrls((prev) => ({ ...prev, [currentImg]: true }))
                    }
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0F172A] to-[#090D16]">
                    <Car className="h-12 w-12 text-slate-500" />
                    <span className="mt-2 text-xs font-semibold uppercase tracking-widest text-slate-400">
                      {vehicle.year} {vehicle.make} {vehicle.model}
                    </span>
                  </div>
                )}

                <div className="absolute left-3 top-3 rounded-full border border-white/20 bg-[#0F172A]/85 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white backdrop-blur-md">
                  {formatCurrency(vehicle.down_payment)} DOWN PAYMENT
                </div>

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveImgIdx((i) => (i === 0 ? images.length - 1 : i - 1))
                      }
                      aria-label="Previous photo"
                      className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white transition hover:bg-black/80"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveImgIdx((i) => (i === images.length - 1 ? 0 : i + 1))
                      }
                      aria-label="Next photo"
                      className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white transition hover:bg-black/80"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Thumbnail Strip */}
              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {images.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setActiveImgIdx(idx)}
                      className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                        idx === activeImgIdx
                          ? "border-[#EF4444]"
                          : "border-white/10 opacity-70 hover:opacity-100"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imgUrl}
                        alt={`Thumbnail ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Read-Only Financing Summary (NO calculators or sliders) */}
              <div className="rounded-xl border border-white/10 bg-[#111827] p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-300">
                    Financing Summary
                  </h3>
                  {settings?.claim_warranty_visible && settings?.claim_warranty_text?.trim() && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#10B981]">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                      {settings.claim_warranty_text}
                    </span>
                  )}
                </div>

                <div
                  className={`mt-3.5 grid gap-3 ${
                    showMonthly && vehicle.loan_term
                      ? "grid-cols-2 sm:grid-cols-4"
                      : showMonthly
                      ? "grid-cols-3"
                      : "grid-cols-2"
                  }`}
                >
                  <div className="rounded-lg border border-white/5 bg-[#090D16] p-3">
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Full Price
                    </span>
                    <span className="mt-1 block text-lg font-extrabold text-white">
                      {formatCurrency(vehicle.full_price)}
                    </span>
                  </div>

                  <div className="rounded-lg border border-white/5 bg-[#090D16] p-3">
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Down Payment
                    </span>
                    <span className="mt-1 block text-lg font-extrabold text-[#EF4444]">
                      {formatCurrency(vehicle.down_payment)}
                    </span>
                  </div>

                  {showMonthly && (
                    <div className="rounded-lg border border-white/5 bg-[#090D16] p-3">
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Monthly
                      </span>
                      <span className="mt-1 block text-lg font-extrabold text-white">
                        {formatCurrency(vehicle.monthly_payment)}/mo
                      </span>
                    </div>
                  )}

                  {showMonthly && vehicle.loan_term && (
                    <div className="rounded-lg border border-white/5 bg-[#090D16] p-3">
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Est. Term
                      </span>
                      <span className="mt-1 block text-base font-bold text-slate-100">
                        {vehicle.loan_term}
                      </span>
                    </div>
                  )}
                </div>

                <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
                  {settings.disclaimer_text}
                </p>
              </div>

              {/* Specifications Grid */}
              <div className="rounded-xl border border-white/10 bg-[#111827] p-4 sm:p-5">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-slate-300">
                  <Settings2 className="h-4 w-4 text-[#EF4444]" />
                  <span>Vehicle Specifications</span>
                </h3>

                <dl className="mt-3.5 grid grid-cols-2 gap-3 sm:grid-cols-2">
                  {specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="rounded-lg border border-white/5 bg-[#090D16]/70 px-3 py-2.5"
                    >
                      <dt className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        {spec.label === "Mileage" && <Gauge className="h-3 w-3 text-slate-500" />}
                        {(spec.label === "Exterior Color" || spec.label === "Interior Color") && (
                          <Palette className="h-3 w-3 text-slate-500" />
                        )}
                        {spec.label === "VIN" && <ShieldCheck className="h-3 w-3 text-slate-500" />}
                        <span>{spec.label}</span>
                      </dt>
                      <dd className="mt-0.5 break-all text-xs font-bold text-slate-100 sm:text-sm">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {/* Right Column: Instant Contact + Direct Inquiry Form */}
            <div className="space-y-4 lg:col-span-5">
              {/* Instant Action Buttons */}
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#10B981] px-4 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-[#059669]"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>WhatsApp Now</span>
                </a>

                <a
                  href={telHref}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-4 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-[#EF4444]"
                >
                  <Phone className="h-4 w-4" />
                  <span>Call Dealer</span>
                </a>
              </div>

              {/* Direct Inquiry Form */}
              <div className="rounded-xl border border-white/10 bg-[#111827] p-4 sm:p-5">
                <h3 className="text-base font-extrabold text-white">
                  Inquire About This Vehicle
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Lock in pickup or delivery for the {vehicle.year} {vehicle.name}. Fast,
                  transparent response directly from {settings.dealership_name}.
                </p>

                <div className="mt-4">
                  <LeadForm
                    settings={settings}
                    source="vehicle_inquiry"
                    vehicleId={isUuid ? vehicle.id : null}
                    vehicleTitle={`${vehicle.year} ${vehicle.name}`}
                    submitLabel="Request This Vehicle"
                    compact
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

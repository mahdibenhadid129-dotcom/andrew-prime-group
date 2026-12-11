"use client";

import { useState } from "react";
import { Car, Check, Phone } from "lucide-react";
import type { SiteSettings, Vehicle } from "@/lib/types";
import {
  buildTelHref,
  buildVehicleWhatsAppMessage,
  buildWhatsAppUrl,
  formatCurrency,
} from "@/lib/sanitize";
import { WhatsAppIcon } from "./WhatsAppIcon";

interface VehicleCardProps {
  vehicle: Vehicle;
  settings: SiteSettings;
  onSelect?: (vehicle: Vehicle) => void;
  previewMode?: boolean;
}

export function VehicleCard({
  vehicle,
  settings,
  onSelect,
  previewMode = false,
}: VehicleCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const primaryImage = Array.isArray(vehicle?.images) && typeof vehicle.images[0] === "string"
    ? vehicle.images[0]
    : "";
  const showMonthly =
    typeof vehicle?.monthly_payment === "number" && vehicle.monthly_payment > 0;

  const whatsappHref = buildWhatsAppUrl(
    settings.whatsapp_number,
    buildVehicleWhatsAppMessage(vehicle, settings)
  );
  const telHref = buildTelHref(settings.phone_tel);

  const handleCardClick = () => {
    if (!previewMode && onSelect) {
      onSelect(vehicle);
    }
  };

  return (
    <article
      onClick={handleCardClick}
      role={previewMode ? undefined : "button"}
      tabIndex={previewMode ? undefined : 0}
      onKeyDown={(e) => {
        if (!previewMode && onSelect && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onSelect(vehicle);
        }
      }}
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111827] shadow-xl transition-all duration-300 ${
        previewMode
          ? ""
          : "cursor-pointer hover:-translate-y-1 hover:border-white/25 hover:shadow-2xl"
      }`}
    >
      {/* Vehicle Photo */}
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#0B1120]">
        {primaryImage && !imgFailed ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={primaryImage}
            alt={`${vehicle.year} ${vehicle.name}`}
            loading="lazy"
            className={`h-full w-full object-cover transition-transform duration-500 ${
              previewMode ? "" : "group-hover:scale-105"
            } ${vehicle.status === "sold" ? "opacity-65 grayscale-[35%]" : ""}`}
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0F172A] via-[#162033] to-[#090D16] p-4 text-center">
            <Car className="h-10 w-10 text-slate-500" />
            <span className="mt-2 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
              {vehicle.make} {vehicle.model}
            </span>
          </div>
        )}

        {/* Top-left Pill Badge: "$X DOWN PAYMENT" (always THIS vehicle's own down_payment) */}
        <div className="absolute left-3 top-3 rounded-full border border-white/20 bg-[#0F172A]/85 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-md backdrop-blur-md">
          {formatCurrency(vehicle.down_payment)} DOWN PAYMENT
        </div>

        {/* Status Badge (Sold / Pending) */}
        {vehicle.status === "sold" && (
          <div className="absolute right-3 top-3 rounded-full bg-[#DC2626] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-lg">
            SOLD
          </div>
        )}
        {vehicle.status === "pending" && (
          <div className="absolute right-3 top-3 rounded-full bg-amber-500 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-950 shadow-lg">
            PENDING
          </div>
        )}
      </div>

      {/* Card Body — flex-1 ensures equal heights and bottom-aligned actions */}
      <div className="flex flex-1 flex-col p-4">
        {/* Title WITHOUT year (year stored separately for search & detail view) */}
        <h3 className="line-clamp-1 text-[17px] font-extrabold tracking-tight text-white">
          {vehicle.name}
        </h3>

        {/* Single-line specs */}
        <p className="mt-0.5 line-clamp-1 text-xs font-medium text-slate-400">
          {vehicle.specs_line || `${vehicle.transmission} • Inspected`}
        </p>

        {/* Metrics Row: FULL PRICE | DOWN | MONTHLY (hide Monthly cleanly if omitted) */}
        <div
          className={`mt-3.5 grid gap-2 border-t border-white/10 pt-3 ${
            showMonthly ? "grid-cols-3" : "grid-cols-2"
          }`}
        >
          <div className="min-w-0">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              FULL PRICE
            </span>
            <span className="mt-0.5 block truncate text-sm font-extrabold text-white">
              {formatCurrency(vehicle.full_price)}
            </span>
          </div>

          <div className="min-w-0">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              DOWN
            </span>
            <span className="mt-0.5 block truncate text-sm font-extrabold text-white">
              {formatCurrency(vehicle.down_payment)}
            </span>
          </div>

          {showMonthly && (
            <div className="min-w-0">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                MONTHLY
              </span>
              <span className="mt-0.5 block truncate text-sm font-extrabold text-white">
                {formatCurrency(vehicle.monthly_payment)}/mo
              </span>
            </div>
          )}
        </div>

        {/* Warranty Trust Line */}
        {settings?.claim_warranty_visible && settings?.claim_warranty_text?.trim() && (
          <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-slate-300">
            <Check className="h-3.5 w-3.5 shrink-0 text-[#10B981]" strokeWidth={3} />
            <span className="line-clamp-1">{settings.claim_warranty_text}</span>
          </div>
        )}

        {/* Bottom Action Row pinned with mt-auto so all cards align in one straight row */}
        <div className="mt-auto grid grid-cols-2 gap-2.5 pt-4">
          <a
            href={previewMode ? undefined : whatsappHref}
            target={previewMode ? undefined : "_blank"}
            rel={previewMode ? undefined : "noopener noreferrer"}
            onClick={(e) => {
              e.stopPropagation();
              if (previewMode) e.preventDefault();
            }}
            className="flex items-center justify-center gap-1.5 rounded-lg bg-[#10B981] px-3 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#059669]"
          >
            <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
            <span>WhatsApp</span>
          </a>

          <a
            href={previewMode ? undefined : telHref}
            onClick={(e) => {
              e.stopPropagation();
              if (previewMode) e.preventDefault();
            }}
            className="flex items-center justify-center gap-1.5 rounded-lg bg-[#DC2626] px-3 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#EF4444]"
          >
            <Phone className="h-3.5 w-3.5 shrink-0" />
            <span>Call</span>
          </a>
        </div>
      </div>
    </article>
  );
}

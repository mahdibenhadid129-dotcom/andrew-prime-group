"use client";

import { useState } from "react";
import { Car, Check, MessageSquare } from "lucide-react";
import type { SiteSettings, Vehicle } from "@/lib/types";
import {
  buildSmsHref,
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

  const primaryImage =
    Array.isArray(vehicle?.images) && typeof vehicle.images[0] === "string"
      ? vehicle.images[0]
      : "";
  const showMonthly =
    typeof vehicle?.monthly_payment === "number" && vehicle.monthly_payment > 0;

  const whatsappHref = buildWhatsAppUrl(
    settings.whatsapp_number,
    buildVehicleWhatsAppMessage(vehicle, settings)
  );
  const smsHref = buildSmsHref(settings.phone_tel);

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
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-[#1E293B] bg-[#121920] shadow-xl transition-all duration-300 ${
        previewMode
          ? ""
          : "cursor-pointer hover:-translate-y-1 hover:border-[#10B981]/45 hover:shadow-2xl"
      }`}
    >
      {/* Vehicle Photo */}
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#0B1014]">
        {primaryImage && !imgFailed ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={primaryImage}
            alt={vehicle.name}
            loading="lazy"
            className={`h-full w-full object-cover transition-transform duration-500 ${
              previewMode ? "" : "group-hover:scale-105"
            } ${vehicle.status === "sold" ? "opacity-65 grayscale-[35%]" : ""}`}
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#121920] via-[#0B1014] to-[#064E3B]/35 p-4 text-center">
            <Car className="h-10 w-10 text-[#10B981]/60" />
            <span className="mt-2 text-[11px] font-semibold uppercase tracking-widest text-[#CBD5E1]">
              {vehicle.make} {vehicle.model}
            </span>
          </div>
        )}

        {/* Top-left Emerald Pill Badge: "$X DOWN PAYMENT" */}
        <div className="absolute left-3 top-3 rounded-full bg-[#059669] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-md">
          {formatCurrency(vehicle.down_payment)} DOWN PAYMENT
        </div>

        {/* Status Badge (Sold / Pending) */}
        {vehicle.status === "sold" && (
          <div className="absolute right-3 top-3 rounded-full bg-red-600 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-lg">
            SOLD
          </div>
        )}
        {vehicle.status === "pending" && (
          <div className="absolute right-3 top-3 rounded-full bg-[#D97706] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-lg">
            PENDING
          </div>
        )}
      </div>

      {/* Card Body — flex-1 ensures equal heights and bottom-aligned actions */}
      <div className="flex flex-1 flex-col p-4">
        {/* Bold Vehicle Title */}
        <h3 className="line-clamp-1 text-[17px] font-extrabold tracking-tight text-white">
          {vehicle.name}
        </h3>

        {/* Single-line Specs Subtitle */}
        <p className="mt-0.5 line-clamp-1 text-xs font-medium text-[#CBD5E1]/75">
          {vehicle.specs_line || `${vehicle.transmission} • Inspected`}
        </p>

        {/* 3-Column Pricing Breakdown: FULL PRICE | DOWN | MONTHLY */}
        <div
          className={`mt-3.5 grid gap-2 border-t border-[#1E293B] pt-3 ${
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

        {/* Emerald Checkmark Trust Line: Clean Title • Ready to Drive */}
        {settings?.claim_warranty_visible && settings?.claim_warranty_text?.trim() && (
          <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#CBD5E1]">
            <Check className="h-3.5 w-3.5 shrink-0 text-[#10B981]" strokeWidth={3} />
            <span className="line-clamp-1">{settings.claim_warranty_text}</span>
          </div>
        )}

        {/* Dual Action Buttons pinned with mt-auto: WhatsApp & Text Us */}
        <div className="mt-auto grid grid-cols-2 gap-2.5 pt-4">
          <a
            href={previewMode ? undefined : whatsappHref}
            target={previewMode ? undefined : "_blank"}
            rel={previewMode ? undefined : "noopener noreferrer"}
            onClick={(e) => {
              e.stopPropagation();
              if (previewMode) e.preventDefault();
            }}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-[#10B981]/50 bg-[#10B981]/15 px-3 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#10B981]/25"
          >
            <WhatsAppIcon className="h-3.5 w-3.5 shrink-0 text-[#10B981]" />
            <span>WhatsApp</span>
          </a>

          <a
            href={previewMode ? undefined : smsHref}
            onClick={(e) => {
              e.stopPropagation();
              if (previewMode) e.preventDefault();
            }}
            className="flex items-center justify-center gap-1.5 rounded-lg bg-[#059669] px-3 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#047857]"
          >
            <MessageSquare className="h-3.5 w-3.5 shrink-0" />
            <span>Text Us</span>
          </a>
        </div>
      </div>
    </article>
  );
}

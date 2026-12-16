"use client";

import { useState } from "react";
import { Car, Check, Mail } from "lucide-react";
import type { SiteSettings, Vehicle } from "@/lib/types";
import {
  buildVehicleEmailHref,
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
  const emailHref = buildVehicleEmailHref(vehicle, settings);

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
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-[#272B33] bg-[#121418] shadow-xl transition-all duration-300 ${
        previewMode
          ? ""
          : "cursor-pointer hover:-translate-y-1 hover:border-[#94A3B8]/50 hover:shadow-2xl"
      }`}
    >
      {/* Classic Studio Photo */}
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#0A0B0D]">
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
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#181B20] via-[#121418] to-[#0A0B0D] p-4 text-center">
            <Car className="h-10 w-10 text-[#94A3B8]/60" />
            <span className="mt-2 text-[11px] font-semibold uppercase tracking-widest text-[#CBD5E1]">
              {vehicle.year} {vehicle.make} {vehicle.model}
            </span>
          </div>
        )}

        {/* Top-left Dark Heritage Pill Badge matching each car's actual down_payment */}
        <div className="absolute left-3 top-3 rounded-md border border-[#B91C1C]/50 bg-[#181B20]/90 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#E2E8F0] shadow-md backdrop-blur-md">
          {formatCurrency(vehicle.down_payment)} DOWN PAYMENT
        </div>

        {/* Status Badge (Sold / Pending) */}
        {vehicle.status === "sold" && (
          <div className="absolute right-3 top-3 rounded-md bg-[#B91C1C] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-lg">
            SOLD
          </div>
        )}
        {vehicle.status === "pending" && (
          <div className="absolute right-3 top-3 rounded-md bg-amber-600 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-lg">
            PENDING
          </div>
        )}
      </div>

      {/* Card Body — flex-1 ensures equal heights and bottom-aligned actions */}
      <div className="flex flex-1 flex-col p-4">
        {/* Bold Title */}
        <h3 className="line-clamp-1 text-[17px] font-extrabold tracking-tight text-[#F8FAFC]">
          {vehicle.name}
        </h3>

        {/* 2-line classic engine/trim specs */}
        <p className="mt-1 line-clamp-2 min-h-[2rem] text-xs font-medium leading-relaxed text-[#94A3B8]">
          {vehicle.specs_line || `${vehicle.engine || vehicle.transmission} • Restored Classic`}
        </p>

        {/* 3-Column Pricing Breakdown inside brushed obsidian tray */}
        <div
          className={`mt-3 grid gap-2 rounded-lg border border-[#272B33] bg-[#181B20]/85 px-2.5 py-2.5 ${
            showMonthly ? "grid-cols-3" : "grid-cols-2"
          }`}
        >
          <div className="min-w-0">
            <span className="block text-[9px] font-semibold uppercase tracking-wider text-[#94A3B8]">
              FULL PRICE
            </span>
            <span className="mt-0.5 block truncate text-xs font-extrabold text-[#F8FAFC] sm:text-sm">
              {formatCurrency(vehicle.full_price)}
            </span>
          </div>

          <div className="min-w-0 border-l border-[#272B33] pl-2">
            <span className="block text-[9px] font-semibold uppercase tracking-wider text-[#94A3B8]">
              DOWN
            </span>
            <span className="mt-0.5 block truncate text-xs font-extrabold text-[#F8FAFC] sm:text-sm">
              {formatCurrency(vehicle.down_payment)}
            </span>
          </div>

          {showMonthly && (
            <div className="min-w-0 border-l border-[#272B33] pl-2">
              <span className="block text-[9px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                MONTHLY
              </span>
              <span className="mt-0.5 block truncate text-xs font-extrabold text-[#E05252] sm:text-sm">
                {formatCurrency(vehicle.monthly_payment)}/mo
              </span>
            </div>
          )}
        </div>

        {/* Certified Classic Restoration Checkmark Line */}
        {settings?.claim_warranty_visible && settings?.claim_warranty_text?.trim() && (
          <div className="mt-3 flex items-center justify-center gap-1.5 text-xs font-medium text-[#CBD5E1]">
            <Check className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" strokeWidth={3} />
            <span className="line-clamp-1">{settings.claim_warranty_text}</span>
          </div>
        )}

        {/* Dual Action Buttons pinned with mt-auto: WhatsApp (green) & Email Us (crimson) */}
        <div className="mt-auto grid grid-cols-2 gap-2.5 pt-3.5">
          <a
            href={previewMode ? undefined : whatsappHref}
            target={previewMode ? undefined : "_blank"}
            rel={previewMode ? undefined : "noopener noreferrer"}
            onClick={(e) => {
              e.stopPropagation();
              if (previewMode) e.preventDefault();
            }}
            className="flex items-center justify-center gap-1.5 rounded-lg bg-[#16A34A] px-3 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#15803D]"
          >
            <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
            <span>WhatsApp</span>
          </a>

          <a
            href={previewMode ? undefined : emailHref}
            onClick={(e) => {
              e.stopPropagation();
              if (previewMode) e.preventDefault();
            }}
            className="flex items-center justify-center gap-1.5 rounded-lg bg-[#B91C1C] px-3 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#991B1B]"
          >
            <Mail className="h-3.5 w-3.5 shrink-0" />
            <span>Email Us</span>
          </a>
        </div>
      </div>
    </article>
  );
}

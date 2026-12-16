import { z } from "zod";
import type { SiteSettings, Vehicle } from "./types";

/**
 * Strips HTML tags, control characters, and normalizes whitespace to defend against XSS.
 */
export function sanitizeText(value: unknown, maxLength = 500): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

/**
 * Sanitizes multi-line text while preserving harmless line breaks.
 */
export function sanitizeMultilineText(value: unknown, maxLength = 2000): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/<[^>]*>/g, "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, maxLength);
}

/**
 * Sanitizes phone numbers to safe characters only.
 */
export function sanitizePhone(value: unknown, maxLength = 35): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[^0-9+\-().\s]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

/**
 * Extracts digits only (for wa.me or tel links). Null/undefined safe.
 */
export function extractDigits(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/\D/g, "");
}

/**
 * Validates and sanitizes an image URL — allows only safe relative /images/ paths or https:// URLs.
 */
export function sanitizeImageUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("/images/") && !trimmed.includes("..") && !/[<>"'`]/.test(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

export function formatCurrency(amount: number | null | undefined): string {
  if (typeof amount !== "number" || !Number.isFinite(amount)) return "$0";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function buildWhatsAppUrl(whatsappNumber: string | null | undefined, message?: string): string {
  const digits = extractDigits(whatsappNumber) || "12272092682";
  if (!message) {
    return `https://wa.me/${digits}`;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildTelHref(phoneTel: string | null | undefined): string {
  const cleaned = typeof phoneTel === "string" ? phoneTel.replace(/[^0-9+]/g, "") : "";
  return `tel:${cleaned || "+12272092682"}`;
}

export function buildSmsHref(phoneTel: string | null | undefined): string {
  const cleaned = typeof phoneTel === "string" ? phoneTel.replace(/[^0-9+]/g, "") : "";
  return `sms:${cleaned || "+12272092682"}`;
}

export function buildVehicleWhatsAppMessage(vehicle: Vehicle, settings: SiteSettings): string {
  const monthlyPart =
    typeof vehicle.monthly_payment === "number" && vehicle.monthly_payment > 0
      ? ` (${formatCurrency(vehicle.monthly_payment)}/mo)`
      : "";
  const dealerName = settings?.dealership_name || "CARLOS CLASSIC MOTORS";
  const carName = vehicle?.name || "classic vehicle";
  const hasYearInName = vehicle?.year && carName.includes(String(vehicle.year));
  const carTitle = hasYearInName || !vehicle?.year ? carName : `${vehicle.year} ${carName}`;
  return `Hello ${dealerName}, I'm interested in the ${carTitle} listed at ${formatCurrency(vehicle?.full_price)} with ${formatCurrency(vehicle?.down_payment)} down${monthlyPart}. Could you share restoration details and nationwide enclosed delivery options?`;
}

export function buildVehicleEmailHref(vehicle: Vehicle, settings: SiteSettings): string {
  const email = settings?.email?.trim() || "carlosclassicmotors@gmail.com";
  const carName = vehicle?.name || "Classic Vehicle";
  const hasYearInName = vehicle?.year && carName.includes(String(vehicle.year));
  const carTitle = hasYearInName || !vehicle?.year ? carName : `${vehicle.year} ${carName}`;
  const subject = `Inquiry: ${carTitle} — ${settings?.dealership_name || "Carlos Classic Motors"}`;
  const body = `Hello Carlos Classic Motors,\n\nI'm interested in the ${carTitle} (${formatCurrency(vehicle?.full_price)} / ${formatCurrency(vehicle?.down_payment)} down). Please send me full restoration documentation, financing terms, and nationwide enclosed delivery details.\n\nThank you!`;
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

// =============================================================================
// ZOD SCHEMAS (Shared Server + Client Validation)
// =============================================================================

export const leadSubmissionSchema = z.object({
  full_name: z
    .string()
    .transform((v) => sanitizeText(v, 120))
    .refine((v) => v.length >= 2, "Please enter your full name."),
  phone: z
    .string()
    .transform((v) => sanitizePhone(v, 35))
    .refine((v) => extractDigits(v).length >= 7, "Please enter a valid phone number."),
  email: z
    .string()
    .transform((v) => sanitizeText(v, 160).toLowerCase())
    .refine((v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Please enter a valid email address."),
  message: z
    .string()
    .optional()
    .default("")
    .transform((v) => sanitizeMultilineText(v, 2000)),
  vehicle_id: z
    .string()
    .uuid()
    .nullable()
    .optional()
    .catch(null),
  vehicle_title: z
    .string()
    .nullable()
    .optional()
    .transform((v) => (v ? sanitizeText(v, 160) : null)),
  source: z.enum(["financing", "vehicle_inquiry", "contact"]).default("financing"),
});

export const vehicleInputSchema = z.object({
  name: z
    .string()
    .transform((v) => sanitizeText(v, 120))
    .refine((v) => v.length >= 2, "Vehicle title is required."),
  year: z.coerce
    .number()
    .int()
    .min(1920, "Year must be 1920 or later.")
    .max(2035, "Year must be 2035 or earlier."),
  make: z
    .string()
    .transform((v) => sanitizeText(v, 60))
    .refine((v) => v.length >= 1, "Make is required."),
  model: z
    .string()
    .transform((v) => sanitizeText(v, 80))
    .refine((v) => v.length >= 1, "Model is required."),
  full_price: z.coerce.number().int().min(0, "Full price must be 0 or greater.").max(10000000),
  down_payment: z.coerce.number().int().min(0, "Down payment must be 0 or greater.").max(10000000),
  monthly_payment: z
    .union([z.coerce.number().int().min(0).max(500000), z.literal(""), z.null(), z.undefined()])
    .transform((v) => (v === "" || v === null || v === undefined || Number.isNaN(v) ? null : Number(v))),
  loan_term: z
    .string()
    .nullable()
    .optional()
    .transform((v) => (v ? sanitizeText(v, 60) : null)),
  specs_line: z
    .string()
    .optional()
    .default("")
    .transform((v) => sanitizeText(v, 160)),
  mileage: z
    .string()
    .optional()
    .default("")
    .transform((v) => sanitizeText(v, 50)),
  transmission: z
    .string()
    .optional()
    .default("Automatic")
    .transform((v) => sanitizeText(v, 60)),
  engine: z
    .string()
    .optional()
    .default("")
    .transform((v) => sanitizeText(v, 80)),
  drivetrain: z
    .string()
    .optional()
    .default("")
    .transform((v) => sanitizeText(v, 40)),
  exterior_color: z
    .string()
    .optional()
    .default("")
    .transform((v) => sanitizeText(v, 60)),
  interior_color: z
    .string()
    .optional()
    .default("")
    .transform((v) => sanitizeText(v, 60)),
  vin: z
    .string()
    .optional()
    .default("")
    .transform((v) => sanitizeText(v, 32).toUpperCase()),
  images: z
    .array(z.string())
    .default([])
    .transform((arr) =>
      arr
        .map((url) => sanitizeImageUrl(url))
        .filter((url): url is string => Boolean(url))
        .slice(0, 12)
    ),
  is_featured: z.boolean().default(false),
  status: z.enum(["available", "pending", "sold"]).default("available"),
  is_sample: z.boolean().default(false),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
});

export const siteSettingsInputSchema = z.object({
  dealership_name: z
    .string()
    .transform((v) => sanitizeText(v, 100))
    .refine((v) => v.length >= 2, "Dealership name is required."),
  tagline: z.string().transform((v) => sanitizeText(v, 140)),
  phone_display: z.string().transform((v) => sanitizePhone(v, 40)),
  phone_tel: z.string().transform((v) => {
    const cleaned = v.replace(/[^0-9+]/g, "").slice(0, 25);
    return cleaned || "+12272092682";
  }),
  whatsapp_number: z.string().transform((v) => extractDigits(v).slice(0, 20) || "12272092682"),
  email: z
    .string()
    .transform((v) => sanitizeText(v, 160).toLowerCase())
    .refine((v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Enter a valid email address."),
  social_handle: z.string().transform((v) => sanitizeText(v, 80)),
  logo_url: z
    .string()
    .transform((v) => sanitizeImageUrl(v) || "/images/carlos-logo.svg"),
  hero_bg_url: z
    .string()
    .transform((v) => sanitizeImageUrl(v) || "/images/carlos-hero-showroom.jpg"),

  hero_headline_line1: z.string().transform((v) => sanitizeText(v, 80)),
  hero_headline_line2: z.string().transform((v) => sanitizeText(v, 80)),
  hero_headline_line3_prefix: z.string().transform((v) => sanitizeText(v, 60)),
  hero_headline_accent: z.string().transform((v) => sanitizeText(v, 60)),
  hero_subtitle: z.string().transform((v) => sanitizeText(v, 220)),
  hero_tagline_line: z.string().transform((v) => sanitizeText(v, 120)),

  claim_verified_business_text: z.string().transform((v) => sanitizeText(v, 100)),
  claim_verified_business_visible: z.boolean(),

  claim_down_payments_text: z.string().transform((v) => sanitizeText(v, 100)),
  claim_down_payments_visible: z.boolean(),

  claim_fast_deals_text: z.string().transform((v) => sanitizeText(v, 100)),
  claim_fast_deals_visible: z.boolean(),

  claim_immediate_pickup_text: z.string().transform((v) => sanitizeText(v, 100)),
  claim_immediate_pickup_visible: z.boolean(),

  claim_easy_approval_text: z.string().transform((v) => sanitizeText(v, 100)),
  claim_easy_approval_visible: z.boolean(),

  claim_excellence_guaranteed_text: z.string().transform((v) => sanitizeText(v, 120)),
  claim_excellence_guaranteed_visible: z.boolean(),

  claim_warranty_text: z.string().transform((v) => sanitizeText(v, 100)),
  claim_warranty_visible: z.boolean(),

  disclaimer_text: z.string().transform((v) => sanitizeMultilineText(v, 500)),
  hide_sold_vehicles: z.boolean(),
});

export const testimonialInputSchema = z.object({
  customer_name: z
    .string()
    .transform((v) => sanitizeText(v, 120))
    .refine((v) => v.length >= 2, "Customer name is required."),
  vehicle_purchased: z
    .string()
    .optional()
    .default("")
    .transform((v) => sanitizeText(v, 140)),
  location: z
    .string()
    .optional()
    .default("")
    .transform((v) => sanitizeText(v, 120)),
  quote: z
    .string()
    .transform((v) => sanitizeMultilineText(v, 1500))
    .refine((v) => v.length >= 5, "Please enter the customer testimonial."),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  is_published: z.boolean().default(true),
});

// =============================================================================
// IMAGE UPLOAD VALIDATION (JPG / PNG / WebP only, max 5 MB, magic byte check)
// =============================================================================
export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function resolveImageMimeType(fileType: string, fileName: string): string | null {
  const lowered = (fileType || "").toLowerCase().trim();
  if (lowered === "image/jpg" || lowered === "image/jpeg") return "image/jpeg";
  if (lowered === "image/png") return "image/png";
  if (lowered === "image/webp") return "image/webp";

  const ext = (fileName || "").toLowerCase().split(".").pop() || "";
  if (ext === "jpg" || ext === "jpeg") return "image/jpeg";
  if (ext === "png") return "image/png";
  if (ext === "webp") return "image/webp";
  return null;
}

export function validateImageMagicBytes(bytes: Uint8Array, mimeType: string): boolean {
  if (bytes.length < 12) return false;
  if (mimeType === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  if (mimeType === "image/webp") {
    return (
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }
  return false;
}

export function getExtensionForMime(mimeType: string): string {
  switch (mimeType) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    default:
      return "jpg";
  }
}

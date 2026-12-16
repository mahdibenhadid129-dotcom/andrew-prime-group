import { DEFAULT_SITE_SETTINGS, FALLBACK_SAMPLE_VEHICLES } from "./defaults";
import { createSupabaseAnonClient } from "./supabase/server";
import type {
  SiteSettings,
  StorefrontData,
  Testimonial,
  Vehicle,
  VehicleStatus,
} from "./types";

function safeString(value: unknown, fallback: string): string {
  if (typeof value === "string") return value;
  return fallback;
}

function safeNonEmptyString(value: unknown, fallback: string): string {
  if (typeof value === "string" && value.trim().length > 0) return value.trim();
  return fallback;
}

function safeBoolean(value: unknown, fallback: boolean): boolean {
  if (typeof value === "boolean") return value;
  return fallback;
}

function safeNumber(value: unknown, fallback: number): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function safeNullableNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function safeImagesArray(raw: unknown, fallbackImage?: unknown): string[] {
  const list: string[] = [];
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (typeof item === "string" && item.trim().length > 0) {
        list.push(item.trim());
      }
    }
  } else if (typeof raw === "string" && raw.trim().length > 0) {
    list.push(raw.trim());
  }

  if (list.length === 0 && typeof fallbackImage === "string" && fallbackImage.trim().length > 0) {
    list.push(fallbackImage.trim());
  }
  return list;
}

const LEGACY_BRAND_NAMES = new Set(["ANDREW PRIME GROUP", "MICHEAL'S AUTO SALES"]);
const LEGACY_LOGOS = new Set([
  "/images/logo.jpg",
  "/images/andrew-logo.png",
  "/images/micheals-logo.svg",
]);
const LEGACY_HEROES = new Set([
  "/images/hero-showroom.svg",
  "/images/hero-showroom.jpg",
  "/images/micheals-hero-showroom.jpg",
]);

/**
 * Guarantees a complete, null-free SiteSettings object even if any column in Supabase is NULL
 * or still holds pre-rebrand legacy defaults.
 */
export function normalizeSiteSettings(raw: Record<string, unknown> | null | undefined): SiteSettings {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_SITE_SETTINGS };

  // If the Supabase row still has an unmigrated previous brand name, serve Carlos Classic Motors defaults
  const rawName = typeof raw.dealership_name === "string" ? raw.dealership_name.trim().toUpperCase() : "";
  if (LEGACY_BRAND_NAMES.has(rawName)) {
    return { ...DEFAULT_SITE_SETTINGS };
  }

  const rawLogo = typeof raw.logo_url === "string" ? raw.logo_url.trim() : "";
  const logoUrl =
    rawLogo && !LEGACY_LOGOS.has(rawLogo) ? rawLogo : DEFAULT_SITE_SETTINGS.logo_url;

  const rawHero = typeof raw.hero_bg_url === "string" ? raw.hero_bg_url.trim() : "";
  const heroBgUrl =
    rawHero && !LEGACY_HEROES.has(rawHero)
      ? rawHero
      : DEFAULT_SITE_SETTINGS.hero_bg_url;

  return {
    id: 1,
    dealership_name: safeNonEmptyString(raw.dealership_name, DEFAULT_SITE_SETTINGS.dealership_name),
    tagline: safeString(raw.tagline, DEFAULT_SITE_SETTINGS.tagline),
    phone_display: safeNonEmptyString(raw.phone_display, DEFAULT_SITE_SETTINGS.phone_display),
    phone_tel: safeNonEmptyString(raw.phone_tel, DEFAULT_SITE_SETTINGS.phone_tel),
    whatsapp_number: safeNonEmptyString(raw.whatsapp_number, DEFAULT_SITE_SETTINGS.whatsapp_number),
    email: safeNonEmptyString(raw.email, DEFAULT_SITE_SETTINGS.email),
    social_handle: safeString(raw.social_handle, DEFAULT_SITE_SETTINGS.social_handle),
    logo_url: logoUrl,
    hero_bg_url: heroBgUrl,

    hero_headline_line1: safeString(raw.hero_headline_line1, DEFAULT_SITE_SETTINGS.hero_headline_line1),
    hero_headline_line2: safeString(raw.hero_headline_line2, DEFAULT_SITE_SETTINGS.hero_headline_line2),
    hero_headline_line3_prefix: safeString(
      raw.hero_headline_line3_prefix,
      DEFAULT_SITE_SETTINGS.hero_headline_line3_prefix
    ),
    hero_headline_accent: safeString(
      raw.hero_headline_accent,
      DEFAULT_SITE_SETTINGS.hero_headline_accent
    ),
    hero_subtitle: safeString(raw.hero_subtitle, DEFAULT_SITE_SETTINGS.hero_subtitle),
    hero_tagline_line: safeString(raw.hero_tagline_line, DEFAULT_SITE_SETTINGS.hero_tagline_line),

    claim_verified_business_text: safeString(
      raw.claim_verified_business_text,
      DEFAULT_SITE_SETTINGS.claim_verified_business_text
    ),
    claim_verified_business_visible: safeBoolean(
      raw.claim_verified_business_visible,
      DEFAULT_SITE_SETTINGS.claim_verified_business_visible
    ),

    claim_down_payments_text: safeString(
      raw.claim_down_payments_text,
      DEFAULT_SITE_SETTINGS.claim_down_payments_text
    ),
    claim_down_payments_visible: safeBoolean(
      raw.claim_down_payments_visible,
      DEFAULT_SITE_SETTINGS.claim_down_payments_visible
    ),

    claim_fast_deals_text: safeString(
      raw.claim_fast_deals_text,
      DEFAULT_SITE_SETTINGS.claim_fast_deals_text
    ),
    claim_fast_deals_visible: safeBoolean(
      raw.claim_fast_deals_visible,
      DEFAULT_SITE_SETTINGS.claim_fast_deals_visible
    ),

    claim_immediate_pickup_text: safeString(
      raw.claim_immediate_pickup_text,
      DEFAULT_SITE_SETTINGS.claim_immediate_pickup_text
    ),
    claim_immediate_pickup_visible: safeBoolean(
      raw.claim_immediate_pickup_visible,
      DEFAULT_SITE_SETTINGS.claim_immediate_pickup_visible
    ),

    claim_easy_approval_text: safeString(
      raw.claim_easy_approval_text,
      DEFAULT_SITE_SETTINGS.claim_easy_approval_text
    ),
    claim_easy_approval_visible: safeBoolean(
      raw.claim_easy_approval_visible,
      DEFAULT_SITE_SETTINGS.claim_easy_approval_visible
    ),

    claim_excellence_guaranteed_text: safeString(
      raw.claim_excellence_guaranteed_text,
      DEFAULT_SITE_SETTINGS.claim_excellence_guaranteed_text
    ),
    claim_excellence_guaranteed_visible: safeBoolean(
      raw.claim_excellence_guaranteed_visible,
      DEFAULT_SITE_SETTINGS.claim_excellence_guaranteed_visible
    ),

    claim_warranty_text: safeString(
      raw.claim_warranty_text,
      DEFAULT_SITE_SETTINGS.claim_warranty_text
    ),
    claim_warranty_visible: safeBoolean(
      raw.claim_warranty_visible,
      DEFAULT_SITE_SETTINGS.claim_warranty_visible
    ),

    disclaimer_text: safeNonEmptyString(raw.disclaimer_text, DEFAULT_SITE_SETTINGS.disclaimer_text),
    hide_sold_vehicles: safeBoolean(
      raw.hide_sold_vehicles,
      DEFAULT_SITE_SETTINGS.hide_sold_vehicles
    ),
    updated_at: typeof raw.updated_at === "string" ? raw.updated_at : undefined,
  };
}

/**
 * Guarantees a complete, null-free Vehicle object even if DB rows have null/missing columns.
 */
export function normalizeVehicle(raw: Record<string, unknown>, index: number): Vehicle {
  const statusRaw = typeof raw.status === "string" ? raw.status.toLowerCase().trim() : "available";
  const status: VehicleStatus =
    statusRaw === "sold" || statusRaw === "pending" || statusRaw === "available"
      ? statusRaw
      : "available";

  return {
    id: safeNonEmptyString(raw.id, `vehicle-${index}`),
    name: safeNonEmptyString(raw.name ?? raw.title, "Pre-Owned Vehicle"),
    year: safeNumber(raw.year, new Date().getFullYear()),
    make: safeString(raw.make, ""),
    model: safeString(raw.model, ""),
    full_price: safeNumber(raw.full_price ?? raw.price, 0),
    down_payment: safeNumber(raw.down_payment, 0),
    monthly_payment: safeNullableNumber(raw.monthly_payment),
    loan_term: typeof raw.loan_term === "string" && raw.loan_term.trim() ? raw.loan_term.trim() : null,
    specs_line: safeString(raw.specs_line ?? raw.specs, ""),
    mileage: safeString(raw.mileage, ""),
    transmission: safeNonEmptyString(raw.transmission, "Automatic"),
    engine: safeString(raw.engine, ""),
    drivetrain: safeString(raw.drivetrain, ""),
    exterior_color: safeString(raw.exterior_color, ""),
    interior_color: safeString(raw.interior_color, ""),
    vin: safeString(raw.vin, ""),
    images: safeImagesArray(raw.images, raw.image_url ?? raw.image),
    is_featured: safeBoolean(raw.is_featured, false),
    status,
    is_sample: safeBoolean(raw.is_sample, false),
    sort_order: safeNumber(raw.sort_order, index),
    created_at: typeof raw.created_at === "string" ? raw.created_at : undefined,
    updated_at: typeof raw.updated_at === "string" ? raw.updated_at : undefined,
  };
}

export function normalizeTestimonial(raw: Record<string, unknown>, index: number): Testimonial {
  const parsedRating = Math.round(safeNumber(raw.rating, 5));
  return {
    id: safeNonEmptyString(raw.id, `testimonial-${index}`),
    customer_name: safeNonEmptyString(raw.customer_name ?? raw.name, "Verified Customer"),
    vehicle_purchased: safeString(raw.vehicle_purchased, ""),
    location: safeString(raw.location, ""),
    quote: safeString(raw.quote ?? raw.content ?? raw.review, ""),
    rating: Math.min(5, Math.max(1, parsedRating)),
    is_published: safeBoolean(raw.is_published, true),
    created_at: typeof raw.created_at === "string" ? raw.created_at : undefined,
    updated_at: typeof raw.updated_at === "string" ? raw.updated_at : undefined,
  };
}

/**
 * Loads public storefront data from Supabase using the anon key (RLS-protected).
 * Every query is independently wrapped in try/catch with safe fallbacks so / NEVER crashes.
 */
export async function getPublicStorefrontData(): Promise<StorefrontData> {
  let supabase = null;
  try {
    supabase = createSupabaseAnonClient();
  } catch {
    supabase = null;
  }

  if (!supabase) {
    return {
      settings: { ...DEFAULT_SITE_SETTINGS },
      vehicles: FALLBACK_SAMPLE_VEHICLES,
      testimonials: [],
      usingFallbackData: true,
    };
  }

  // 1. Site Settings (isolated try/catch)
  let settings: SiteSettings = { ...DEFAULT_SITE_SETTINGS };
  try {
    const settingsRes = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();
    if (!settingsRes.error && settingsRes.data) {
      settings = normalizeSiteSettings(settingsRes.data as Record<string, unknown>);
    }
  } catch {
    settings = { ...DEFAULT_SITE_SETTINGS };
  }

  // 2. Vehicles (isolated try/catch with fallback ordering + 8 sample showcase fallback)
  let vehicles: Vehicle[] = FALLBACK_SAMPLE_VEHICLES;
  let usingFallbackData = false;
  try {
    let vehiclesRes = await supabase
      .from("vehicles")
      .select("*")
      .order("is_featured", { ascending: false })
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    // Fallback if sort_order or is_featured column is missing in a custom DB
    if (vehiclesRes.error) {
      vehiclesRes = await supabase
        .from("vehicles")
        .select("*")
        .order("created_at", { ascending: false });
    }

    if (!vehiclesRes.error && Array.isArray(vehiclesRes.data)) {
      const dbVehicles = (vehiclesRes.data as Record<string, unknown>[]).map((row, idx) =>
        normalizeVehicle(row, idx)
      );
      const realVehicles = dbVehicles.filter((v) => !v.is_sample);

      // If only legacy sample cars from earlier brands exist in DB before rebrand migration, serve the 4 Carlos Classic Motors legends
      const hasLegacySamplesOnly =
        realVehicles.length === 0 &&
        dbVehicles.length > 0 &&
        dbVehicles.some(
          (v) =>
            v.is_sample &&
            (v.name === "Kia K5 Sport Sedan" || v.name === "2016 Honda Accord Sport")
        );

      // Automatic rule: as soon as any real vehicle (is_sample = false) exists,
      // show ONLY real vehicles. Otherwise show sample showcase vehicles.
      const activePool =
        realVehicles.length > 0
          ? realVehicles
          : hasLegacySamplesOnly || dbVehicles.length === 0
          ? FALLBACK_SAMPLE_VEHICLES
          : dbVehicles;

      vehicles = activePool.filter((v) =>
        settings.hide_sold_vehicles ? v.status !== "sold" : true
      );
    } else {
      usingFallbackData = true;
      vehicles = FALLBACK_SAMPLE_VEHICLES;
    }
  } catch {
    usingFallbackData = true;
    vehicles = FALLBACK_SAMPLE_VEHICLES;
  }

  // 3. Published Testimonials (isolated try/catch -> safe empty array [])
  let testimonials: Testimonial[] = [];
  try {
    const testimonialsRes = await supabase
      .from("testimonials")
      .select("*")
      .eq("is_published", true)
      .order("created_at", { ascending: false });

    if (!testimonialsRes.error && Array.isArray(testimonialsRes.data)) {
      testimonials = (testimonialsRes.data as Record<string, unknown>[])
        .map((row, idx) => normalizeTestimonial(row, idx))
        .filter((t) => t.quote.trim().length > 0);
    }
  } catch {
    testimonials = [];
  }

  return {
    settings,
    vehicles: Array.isArray(vehicles) ? vehicles : FALLBACK_SAMPLE_VEHICLES,
    testimonials: Array.isArray(testimonials) ? testimonials : [],
    usingFallbackData,
  };
}

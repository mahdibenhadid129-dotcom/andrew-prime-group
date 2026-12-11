import { DEFAULT_SITE_SETTINGS, FALLBACK_SAMPLE_VEHICLES } from "./defaults";
import { createSupabaseAnonClient } from "./supabase/server";
import type { SiteSettings, StorefrontData, Testimonial, Vehicle } from "./types";

function mergeSettings(raw: Partial<SiteSettings> | null | undefined): SiteSettings {
  if (!raw) return DEFAULT_SITE_SETTINGS;

  const logoUrl =
    raw.logo_url?.trim() && raw.logo_url !== "/images/logo.jpg"
      ? raw.logo_url.trim()
      : DEFAULT_SITE_SETTINGS.logo_url;

  const heroBgUrl =
    raw.hero_bg_url?.trim() && raw.hero_bg_url !== "/images/hero-showroom.svg"
      ? raw.hero_bg_url.trim()
      : DEFAULT_SITE_SETTINGS.hero_bg_url;

  return {
    ...DEFAULT_SITE_SETTINGS,
    ...raw,
    logo_url: logoUrl,
    hero_bg_url: heroBgUrl,
    id: 1,
  };
}

/**
 * Loads public storefront data from Supabase using the anon key (RLS-protected).
 * - Automatically hides sample showcase vehicles as soon as any real vehicle (is_sample = false) exists.
 * - Restores the 8 default showcase vehicles when inventory is empty or DB is not yet connected.
 */
export async function getPublicStorefrontData(): Promise<StorefrontData> {
  const supabase = createSupabaseAnonClient();

  if (!supabase) {
    return {
      settings: DEFAULT_SITE_SETTINGS,
      vehicles: FALLBACK_SAMPLE_VEHICLES,
      testimonials: [],
      usingFallbackData: true,
    };
  }

  try {
    const [settingsRes, vehiclesRes, testimonialsRes] = await Promise.all([
      supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
      supabase
        .from("vehicles")
        .select("*")
        .order("is_featured", { ascending: false })
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false }),
      supabase
        .from("testimonials")
        .select("*")
        .eq("is_published", true)
        .order("created_at", { ascending: false }),
    ]);

    const settings = mergeSettings(settingsRes.data as Partial<SiteSettings> | null);

    let vehicles: Vehicle[] = [];
    if (!vehiclesRes.error && Array.isArray(vehiclesRes.data)) {
      const dbVehicles = vehiclesRes.data as Vehicle[];
      const realVehicles = dbVehicles.filter((v) => !v.is_sample);

      // Automatic rule: if at least one real vehicle exists, show ONLY real vehicles.
      // Otherwise show sample vehicles (falling back to the 8 showcase defaults if DB is empty).
      const activePool =
        realVehicles.length > 0
          ? realVehicles
          : dbVehicles.length > 0
          ? dbVehicles
          : FALLBACK_SAMPLE_VEHICLES;

      vehicles = activePool.filter((v) =>
        settings.hide_sold_vehicles ? v.status !== "sold" : true
      );
    } else {
      vehicles = FALLBACK_SAMPLE_VEHICLES;
    }

    const testimonials: Testimonial[] =
      !testimonialsRes.error && Array.isArray(testimonialsRes.data)
        ? (testimonialsRes.data as Testimonial[])
        : [];

    return {
      settings,
      vehicles,
      testimonials,
      usingFallbackData: Boolean(vehiclesRes.error),
    };
  } catch {
    return {
      settings: DEFAULT_SITE_SETTINGS,
      vehicles: FALLBACK_SAMPLE_VEHICLES,
      testimonials: [],
      usingFallbackData: true,
    };
  }
}

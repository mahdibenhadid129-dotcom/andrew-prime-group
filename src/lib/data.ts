import { DEFAULT_SITE_SETTINGS, FALLBACK_SAMPLE_VEHICLES } from "./defaults";
import { createSupabaseAnonClient } from "./supabase/server";
import type { SiteSettings, StorefrontData, Testimonial, Vehicle } from "./types";

function mergeSettings(raw: Partial<SiteSettings> | null | undefined): SiteSettings {
  if (!raw) return DEFAULT_SITE_SETTINGS;
  return {
    ...DEFAULT_SITE_SETTINGS,
    ...raw,
    id: 1,
  };
}

/**
 * Loads public storefront data from Supabase using the anon key (RLS-protected).
 * Falls back gracefully to default settings + sample inventory if Supabase is not yet configured.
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
      vehicles = (vehiclesRes.data as Vehicle[]).filter((v) =>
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

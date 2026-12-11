import { DEFAULT_SITE_SETTINGS, FALLBACK_SAMPLE_VEHICLES } from "@/lib/defaults";
import { getPublicStorefrontData } from "@/lib/data";
import { StorefrontClient } from "@/components/StorefrontClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let settings = DEFAULT_SITE_SETTINGS;
  let vehicles = FALLBACK_SAMPLE_VEHICLES;
  let testimonials: Awaited<ReturnType<typeof getPublicStorefrontData>>["testimonials"] = [];

  try {
    const data = await getPublicStorefrontData();
    settings = data.settings || DEFAULT_SITE_SETTINGS;
    vehicles = Array.isArray(data.vehicles) ? data.vehicles : FALLBACK_SAMPLE_VEHICLES;
    testimonials = Array.isArray(data.testimonials) ? data.testimonials : [];
  } catch {
    settings = DEFAULT_SITE_SETTINGS;
    vehicles = FALLBACK_SAMPLE_VEHICLES;
    testimonials = [];
  }

  return (
    <StorefrontClient
      settings={settings}
      vehicles={vehicles}
      testimonials={testimonials}
    />
  );
}

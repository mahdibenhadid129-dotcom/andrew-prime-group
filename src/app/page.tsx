import { getPublicStorefrontData } from "@/lib/data";
import { StorefrontClient } from "@/components/StorefrontClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { settings, vehicles, testimonials } = await getPublicStorefrontData();

  return (
    <StorefrontClient
      settings={settings}
      vehicles={vehicles}
      testimonials={testimonials}
    />
  );
}

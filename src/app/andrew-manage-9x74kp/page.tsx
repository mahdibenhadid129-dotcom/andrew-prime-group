import type { Metadata } from "next";
import { normalizeSiteSettings, normalizeTestimonial, normalizeVehicle } from "@/lib/data";
import {
  getOwnerUserId,
  getSessionTimeoutMs,
  isSupabaseConfigured,
} from "@/lib/supabase/config";
import { createSupabaseServerClient, verifyOwnerSession } from "@/lib/supabase/server";
import type { Lead } from "@/lib/types";
import { AdminDashboard } from "./_components/AdminDashboard";
import { AdminLoginForm } from "./_components/AdminLoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Owner Console",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

interface AdminPageProps {
  searchParams: Promise<{ reason?: string }>;
}

export default async function PrivateOwnerConsolePage({ searchParams }: AdminPageProps) {
  const params = await searchParams;
  const supabaseReady = isSupabaseConfigured();
  const ownerIdReady = Boolean(getOwnerUserId());

  const verification = await verifyOwnerSession();

  if (!verification.isOwner) {
    return (
      <AdminLoginForm
        configMissing={!supabaseReady}
        ownerIdMissing={supabaseReady && !ownerIdReady}
        timedOut={params.reason === "timeout" || verification.reason === "session_expired"}
      />
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return <AdminLoginForm configMissing ownerIdMissing={false} timedOut={false} />;
  }

  const [settingsRes, vehiclesRes, leadsRes, testimonialsRes] = await Promise.all([
    supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
    supabase
      .from("vehicles")
      .select("*")
      .order("is_featured", { ascending: false })
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false }),
    supabase.from("leads").select("*").order("created_at", { ascending: false }),
    supabase.from("testimonials").select("*").order("created_at", { ascending: false }),
  ]);

  const settings = normalizeSiteSettings(
    settingsRes.data as Record<string, unknown> | null | undefined
  );

  const vehicles = Array.isArray(vehiclesRes.data)
    ? (vehiclesRes.data as Record<string, unknown>[]).map((row, idx) =>
        normalizeVehicle(row, idx)
      )
    : [];
  const leads = Array.isArray(leadsRes.data) ? (leadsRes.data as Lead[]) : [];
  const testimonials = Array.isArray(testimonialsRes.data)
    ? (testimonialsRes.data as Record<string, unknown>[]).map((row, idx) =>
        normalizeTestimonial(row, idx)
      )
    : [];

  return (
    <AdminDashboard
      ownerEmail={verification.email || "Owner"}
      sessionTimeoutMs={getSessionTimeoutMs()}
      initialSettings={settings}
      initialVehicles={vehicles}
      initialLeads={leads}
      initialTestimonials={testimonials}
    />
  );
}

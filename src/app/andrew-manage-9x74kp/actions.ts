"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { FALLBACK_SAMPLE_VEHICLES } from "@/lib/defaults";
import { checkRateLimit, getClientIpFromHeaders, resetRateLimit } from "@/lib/rate-limit";
import {
  getExtensionForMime,
  MAX_IMAGE_SIZE_BYTES,
  resolveImageMimeType,
  sanitizeText,
  siteSettingsInputSchema,
  testimonialInputSchema,
  validateImageMagicBytes,
  vehicleInputSchema,
} from "@/lib/sanitize";
import {
  ADMIN_LAST_ACTIVE_COOKIE,
  ADMIN_ROUTE_PATH,
  getOwnerUserId,
  getSessionTimeoutMs,
} from "@/lib/supabase/config";
import { createSupabaseServerClient, verifyOwnerSession } from "@/lib/supabase/server";
import type { LeadStatus, SiteSettings, Testimonial, Vehicle, VehicleStatus } from "@/lib/types";

interface ActionResult<T = void> {
  ok: boolean;
  error?: string;
  data?: T;
  samplesCleared?: boolean;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function refreshOwnerActivityCookie() {
  const cookieStore = await cookies();
  const isProd = process.env.NODE_ENV === "production";
  const timeoutMs = getSessionTimeoutMs();

  cookieStore.set(ADMIN_LAST_ACTIVE_COOKIE, String(Date.now()), {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: ADMIN_ROUTE_PATH,
    maxAge: Math.ceil(timeoutMs / 1000),
  });
}

async function requireOwner() {
  const verification = await verifyOwnerSession();
  if (!verification.isOwner) {
    return {
      ok: false as const,
      error:
        verification.reason === "session_expired"
          ? "Your session timed out due to inactivity. Please sign in again."
          : "Unauthorized. Owner authentication is required.",
    };
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false as const, error: "Supabase is not configured." };
  }
  await refreshOwnerActivityCookie();
  return { ok: true as const, supabase };
}

function revalidateAll() {
  revalidatePath("/");
  revalidatePath(ADMIN_ROUTE_PATH);
}

// =============================================================================
// AUTHENTICATION ACTIONS
// =============================================================================

export async function adminLoginAction(
  emailInput: string,
  passwordInput: string
): Promise<ActionResult> {
  const headersList = await headers();
  const ip = getClientIpFromHeaders(headersList);

  const email = sanitizeText(emailInput, 160).toLowerCase();
  const password = typeof passwordInput === "string" ? passwordInput : "";

  if (!email || !password) {
    return { ok: false, error: "Please enter both email and password." };
  }

  // Rate limit by IP and by email (5 attempts / 15 min)
  const ipLimit = checkRateLimit("admin_login_ip", ip, 5, 15 * 60 * 1000);
  const emailLimit = checkRateLimit("admin_login_email", email, 5, 15 * 60 * 1000);
  if (!ipLimit.allowed || !emailLimit.allowed) {
    const waitMin = Math.max(
      1,
      Math.ceil(Math.max(ipLimit.retryAfterSeconds, emailLimit.retryAfterSeconds) / 60)
    );
    return {
      ok: false,
      error: `Too many login attempts. Please wait approximately ${waitMin} minute(s) before trying again.`,
    };
  }

  const ownerUserId = getOwnerUserId();
  if (!ownerUserId) {
    return {
      ok: false,
      error: "OWNER_USER_ID is not configured in server environment variables.",
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false, error: "Supabase environment variables are not configured." };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return { ok: false, error: "Invalid credentials." };
  }

  // Strictly enforce single pre-created owner account
  if (data.user.id.toLowerCase() !== ownerUserId) {
    await supabase.auth.signOut();
    return { ok: false, error: "Access denied for this account." };
  }

  resetRateLimit("admin_login_ip", ip);
  resetRateLimit("admin_login_email", email);
  await refreshOwnerActivityCookie();
  revalidatePath(ADMIN_ROUTE_PATH);

  return { ok: true };
}

export async function adminLogoutAction(): Promise<ActionResult> {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_LAST_ACTIVE_COOKIE);
  revalidatePath(ADMIN_ROUTE_PATH);
  return { ok: true };
}

// =============================================================================
// STORAGE IMAGE UPLOAD (JPG / PNG / WebP only, max 5 MB, upsert: true)
// =============================================================================

async function validateAndPrepareImage(file: unknown) {
  if (!(file instanceof File)) {
    return { ok: false as const, error: "No image file provided." };
  }

  if (file.size === 0 || file.size > MAX_IMAGE_SIZE_BYTES) {
    return { ok: false as const, error: "Image must be between 1 byte and 5 MB." };
  }

  const mimeType = resolveImageMimeType(file.type, file.name);
  if (!mimeType) {
    return { ok: false as const, error: "Only JPG, PNG, and WebP images are allowed." };
  }

  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);

  if (!validateImageMagicBytes(bytes, mimeType)) {
    return {
      ok: false as const,
      error: "Invalid image file content. File must be a genuine JPG, PNG, or WebP image.",
    };
  }

  return {
    ok: true as const,
    bytes,
    mimeType,
    ext: getExtensionForMime(mimeType),
  };
}

export async function uploadAdminImageAction(
  formData: FormData
): Promise<ActionResult<{ url: string }>> {
  const auth = await requireOwner();
  if (!auth.ok) return { ok: false, error: auth.error };

  const prepared = await validateAndPrepareImage(formData.get("file"));
  if (!prepared.ok) return { ok: false, error: prepared.error };

  const folderRaw = formData.get("folder");
  const folder = folderRaw === "brand" ? "brand" : "vehicles";
  const filePath = `${folder}/${Date.now()}-${randomUUID()}.${prepared.ext}`;

  const { error: uploadError } = await auth.supabase.storage
    .from("vehicle-images")
    .upload(filePath, prepared.bytes, {
      contentType: prepared.mimeType,
      cacheControl: "3600",
      upsert: true,
    });

  if (uploadError) {
    return {
      ok: false,
      error: `Upload failed: ${uploadError.message}`,
    };
  }

  const {
    data: { publicUrl },
  } = auth.supabase.storage.from("vehicle-images").getPublicUrl(filePath);

  return { ok: true, data: { url: publicUrl } };
}

/**
 * Uploads a custom dealership Logo or Hero Background Photo directly to
 * supabase.storage.from('vehicle-images').upload(filePath, file, { upsert: true }),
 * gets the public URL, and saves it to site_settings (id = 1) immediately so it goes live.
 */
export async function uploadBrandMediaAction(
  formData: FormData
): Promise<ActionResult<{ url: string; settings: SiteSettings }>> {
  const auth = await requireOwner();
  if (!auth.ok) return { ok: false, error: auth.error };

  const field = formData.get("field");
  if (field !== "logo" && field !== "hero") {
    return { ok: false, error: "Invalid media target." };
  }

  const prepared = await validateAndPrepareImage(formData.get("file"));
  if (!prepared.ok) return { ok: false, error: prepared.error };

  const filePath = `brand/${field}-${Date.now()}.${prepared.ext}`;

  const { error: uploadError } = await auth.supabase.storage
    .from("vehicle-images")
    .upload(filePath, prepared.bytes, {
      contentType: prepared.mimeType,
      cacheControl: "3600",
      upsert: true,
    });

  if (uploadError) {
    return {
      ok: false,
      error: `Storage upload failed: ${uploadError.message}`,
    };
  }

  const {
    data: { publicUrl },
  } = auth.supabase.storage.from("vehicle-images").getPublicUrl(filePath);

  const column = field === "logo" ? "logo_url" : "hero_bg_url";

  const { data: updatedSettings, error: saveError } = await auth.supabase
    .from("site_settings")
    .upsert({ id: 1, [column]: publicUrl }, { onConflict: "id" })
    .select("*")
    .single();

  if (saveError) {
    return {
      ok: false,
      error: `Uploaded to storage, but saving to site_settings failed: ${saveError.message}`,
    };
  }

  revalidateAll();
  return {
    ok: true,
    data: {
      url: publicUrl,
      settings: updatedSettings as SiteSettings,
    },
  };
}

// =============================================================================
// VEHICLE CRUD ACTIONS
// =============================================================================

export async function saveVehicleAction(
  id: string | null,
  input: unknown
): Promise<ActionResult<Vehicle>> {
  const auth = await requireOwner();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = vehicleInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "Invalid vehicle data.",
    };
  }

  const data = parsed.data;

  if (id) {
    if (!UUID_REGEX.test(id)) {
      return { ok: false, error: "Invalid vehicle identifier." };
    }
    const { data: updated, error } = await auth.supabase
      .from("vehicles")
      .update(data)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      return { ok: false, error: `Could not update vehicle: ${error.message}` };
    }

    revalidateAll();
    return { ok: true, data: updated as Vehicle };
  }

  const { data: created, error } = await auth.supabase
    .from("vehicles")
    .insert({ ...data, is_sample: false })
    .select("*")
    .single();

  if (error) {
    return { ok: false, error: `Could not add vehicle: ${error.message}` };
  }

  // Automatic rule: as soon as the owner adds their first real vehicle (is_sample = false),
  // automatically remove all sample showcase vehicles (is_sample = true).
  const { data: removedSamples } = await auth.supabase
    .from("vehicles")
    .delete()
    .eq("is_sample", true)
    .select("id");

  revalidateAll();
  return {
    ok: true,
    data: created as Vehicle,
    samplesCleared: (removedSamples?.length || 0) > 0,
  };
}

export async function restoreSampleVehiclesAction(): Promise<ActionResult<Vehicle[]>> {
  const auth = await requireOwner();
  if (!auth.ok) return { ok: false, error: auth.error };

  // Remove any existing sample rows first to avoid duplicates
  await auth.supabase.from("vehicles").delete().eq("is_sample", true);

  const seedRows = FALLBACK_SAMPLE_VEHICLES.map((v) => ({
    name: v.name,
    year: v.year,
    make: v.make,
    model: v.model,
    full_price: v.full_price,
    down_payment: v.down_payment,
    monthly_payment: v.monthly_payment,
    loan_term: v.loan_term,
    specs_line: v.specs_line,
    mileage: v.mileage,
    transmission: v.transmission,
    engine: v.engine,
    drivetrain: v.drivetrain,
    exterior_color: v.exterior_color,
    interior_color: v.interior_color,
    vin: v.vin,
    images: v.images,
    is_featured: v.is_featured,
    status: v.status,
    is_sample: true,
    sort_order: v.sort_order,
  }));

  const { data: inserted, error } = await auth.supabase
    .from("vehicles")
    .insert(seedRows)
    .select("*");

  if (error) {
    return { ok: false, error: `Could not restore showcase vehicles: ${error.message}` };
  }

  revalidateAll();
  return { ok: true, data: (inserted as Vehicle[]) || [] };
}

export async function quickUpdateVehicleAction(
  id: string,
  patch: { is_featured?: boolean; status?: VehicleStatus }
): Promise<ActionResult<Vehicle>> {
  const auth = await requireOwner();
  if (!auth.ok) return { ok: false, error: auth.error };

  if (!UUID_REGEX.test(id)) {
    return { ok: false, error: "Invalid vehicle identifier." };
  }

  const cleanPatch: Partial<Vehicle> = {};
  if (typeof patch.is_featured === "boolean") {
    cleanPatch.is_featured = patch.is_featured;
  }
  if (patch.status && ["available", "pending", "sold"].includes(patch.status)) {
    cleanPatch.status = patch.status;
  }

  const { data, error } = await auth.supabase
    .from("vehicles")
    .update(cleanPatch)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return { ok: false, error: `Update failed: ${error.message}` };
  }

  revalidateAll();
  return { ok: true, data: data as Vehicle };
}

export async function duplicateVehicleAction(id: string): Promise<ActionResult<Vehicle>> {
  const auth = await requireOwner();
  if (!auth.ok) return { ok: false, error: auth.error };

  if (!UUID_REGEX.test(id)) {
    return { ok: false, error: "Invalid vehicle identifier." };
  }

  const { data: source, error: fetchError } = await auth.supabase
    .from("vehicles")
    .select("*")
    .eq("id", id)
    .single();

  if (fetchError || !source) {
    return { ok: false, error: "Source vehicle not found." };
  }

  const src = source as Vehicle;
  const { data: duplicated, error: insertError } = await auth.supabase
    .from("vehicles")
    .insert({
      name: sanitizeText(`${src.name} (Copy)`, 120),
      year: src.year,
      make: src.make,
      model: src.model,
      full_price: src.full_price,
      down_payment: src.down_payment,
      monthly_payment: src.monthly_payment,
      loan_term: src.loan_term,
      specs_line: src.specs_line,
      mileage: src.mileage,
      transmission: src.transmission,
      engine: src.engine,
      drivetrain: src.drivetrain,
      exterior_color: src.exterior_color,
      interior_color: src.interior_color,
      vin: "",
      images: src.images || [],
      is_featured: false,
      status: "available",
      is_sample: false,
      sort_order: src.sort_order + 1,
    })
    .select("*")
    .single();

  if (insertError) {
    return { ok: false, error: `Could not duplicate vehicle: ${insertError.message}` };
  }

  // Automatic rule: duplicating creates a real vehicle (is_sample = false), so clear samples
  const { data: removedSamples } = await auth.supabase
    .from("vehicles")
    .delete()
    .eq("is_sample", true)
    .select("id");

  revalidateAll();
  return {
    ok: true,
    data: duplicated as Vehicle,
    samplesCleared: (removedSamples?.length || 0) > 0,
  };
}

export async function deleteVehicleAction(id: string): Promise<ActionResult> {
  const auth = await requireOwner();
  if (!auth.ok) return { ok: false, error: auth.error };

  if (!UUID_REGEX.test(id)) {
    return { ok: false, error: "Invalid vehicle identifier." };
  }

  const { error } = await auth.supabase.from("vehicles").delete().eq("id", id);
  if (error) {
    return { ok: false, error: `Delete failed: ${error.message}` };
  }

  revalidateAll();
  return { ok: true };
}

export async function deleteAllSampleVehiclesAction(): Promise<
  ActionResult<{ deletedCount: number }>
> {
  const auth = await requireOwner();
  if (!auth.ok) return { ok: false, error: auth.error };

  const { data, error } = await auth.supabase
    .from("vehicles")
    .delete()
    .eq("is_sample", true)
    .select("id");

  if (error) {
    return { ok: false, error: `Could not delete sample vehicles: ${error.message}` };
  }

  revalidateAll();
  return { ok: true, data: { deletedCount: data?.length || 0 } };
}

// =============================================================================
// LEADS ACTIONS
// =============================================================================

export async function updateLeadStatusAction(
  id: string,
  status: LeadStatus
): Promise<ActionResult> {
  const auth = await requireOwner();
  if (!auth.ok) return { ok: false, error: auth.error };

  if (!UUID_REGEX.test(id) || !["new", "contacted", "sold"].includes(status)) {
    return { ok: false, error: "Invalid lead update request." };
  }

  const { error } = await auth.supabase.from("leads").update({ status }).eq("id", id);
  if (error) {
    return { ok: false, error: `Could not update lead status: ${error.message}` };
  }

  revalidatePath(ADMIN_ROUTE_PATH);
  return { ok: true };
}

export async function deleteLeadAction(id: string): Promise<ActionResult> {
  const auth = await requireOwner();
  if (!auth.ok) return { ok: false, error: auth.error };

  if (!UUID_REGEX.test(id)) {
    return { ok: false, error: "Invalid lead identifier." };
  }

  const { error } = await auth.supabase.from("leads").delete().eq("id", id);
  if (error) {
    return { ok: false, error: `Could not delete lead: ${error.message}` };
  }

  revalidatePath(ADMIN_ROUTE_PATH);
  return { ok: true };
}

// =============================================================================
// SITE SETTINGS ACTIONS
// =============================================================================

export async function saveSiteSettingsAction(
  input: unknown
): Promise<ActionResult<SiteSettings>> {
  const auth = await requireOwner();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = siteSettingsInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "Invalid site settings.",
    };
  }

  const { data, error } = await auth.supabase
    .from("site_settings")
    .upsert({ id: 1, ...parsed.data }, { onConflict: "id" })
    .select("*")
    .single();

  if (error) {
    return { ok: false, error: `Could not save settings: ${error.message}` };
  }

  revalidateAll();
  return { ok: true, data: data as SiteSettings };
}

// =============================================================================
// TESTIMONIALS ACTIONS
// =============================================================================

export async function saveTestimonialAction(
  id: string | null,
  input: unknown
): Promise<ActionResult<Testimonial>> {
  const auth = await requireOwner();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = testimonialInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "Invalid testimonial data.",
    };
  }

  if (id) {
    if (!UUID_REGEX.test(id)) {
      return { ok: false, error: "Invalid testimonial identifier." };
    }
    const { data, error } = await auth.supabase
      .from("testimonials")
      .update(parsed.data)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      return { ok: false, error: `Could not update testimonial: ${error.message}` };
    }

    revalidateAll();
    return { ok: true, data: data as Testimonial };
  }

  const { data, error } = await auth.supabase
    .from("testimonials")
    .insert(parsed.data)
    .select("*")
    .single();

  if (error) {
    return { ok: false, error: `Could not create testimonial: ${error.message}` };
  }

  revalidateAll();
  return { ok: true, data: data as Testimonial };
}

export async function deleteTestimonialAction(id: string): Promise<ActionResult> {
  const auth = await requireOwner();
  if (!auth.ok) return { ok: false, error: auth.error };

  if (!UUID_REGEX.test(id)) {
    return { ok: false, error: "Invalid testimonial identifier." };
  }

  const { error } = await auth.supabase.from("testimonials").delete().eq("id", id);
  if (error) {
    return { ok: false, error: `Could not delete testimonial: ${error.message}` };
  }

  revalidateAll();
  return { ok: true };
}

export const ADMIN_LAST_ACTIVE_COOKIE = "apg_admin_last_active";
export const ADMIN_ROUTE_PATH = "/andrew-manage-9x74kp";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function getSupabaseConfig(): { url: string; anonKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || "";

  if (
    !url ||
    !anonKey ||
    url.includes("your-project-ref") ||
    anonKey.includes("your-supabase-anon-key")
  ) {
    return null;
  }

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
  } catch {
    return null;
  }

  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}

export function getOwnerUserId(): string | null {
  const raw = process.env.OWNER_USER_ID?.trim() || "";
  if (
    !raw ||
    raw === "00000000-0000-0000-0000-000000000000" ||
    raw === "PASTE_OWNER_USER_ID_HERE" ||
    !UUID_REGEX.test(raw)
  ) {
    return null;
  }
  return raw.toLowerCase();
}

export function getSessionTimeoutMs(): number {
  const parsed = Number(process.env.ADMIN_SESSION_TIMEOUT_MINUTES || "30");
  const minutes = Number.isFinite(parsed) && parsed >= 5 && parsed <= 240 ? parsed : 30;
  return minutes * 60 * 1000;
}

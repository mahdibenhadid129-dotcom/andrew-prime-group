import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import {
  ADMIN_LAST_ACTIVE_COOKIE,
  getOwnerUserId,
  getSessionTimeoutMs,
  getSupabaseConfig,
} from "./config";

/**
 * Cookie-aware Supabase client for Server Components and Server Actions.
 * Uses ONLY the public anon key — security is strictly enforced by Supabase RLS + Owner UID.
 */
export async function createSupabaseServerClient() {
  const config = getSupabaseConfig();
  if (!config) return null;

  const cookieStore = await cookies();

  return createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options?: CookieOptions }[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called from a Server Component where mutating cookies is not allowed;
          // middleware handles session refresh cookies on incoming requests.
        }
      },
    },
  });
}

/**
 * Stateless anon Supabase client for public storefront reads and public lead inserts.
 */
export function createSupabaseAnonClient() {
  const config = getSupabaseConfig();
  if (!config) return null;

  return createClient(config.url, config.anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

export interface OwnerVerificationResult {
  isOwner: boolean;
  userId?: string;
  email?: string;
  reason?: "not_configured" | "no_owner_id" | "unauthenticated" | "not_owner" | "session_expired";
}

/**
 * Strict server-side verification that the caller holds a valid, non-expired session
 * belonging specifically to OWNER_USER_ID (never "any authenticated user").
 */
export async function verifyOwnerSession(): Promise<OwnerVerificationResult> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { isOwner: false, reason: "not_configured" };
  }

  const ownerUserId = getOwnerUserId();
  if (!ownerUserId) {
    return { isOwner: false, reason: "no_owner_id" };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { isOwner: false, reason: "unauthenticated" };
  }

  if (user.id.toLowerCase() !== ownerUserId) {
    return { isOwner: false, reason: "not_owner" };
  }

  const cookieStore = await cookies();
  const lastActiveRaw = cookieStore.get(ADMIN_LAST_ACTIVE_COOKIE)?.value;
  if (lastActiveRaw) {
    const lastActive = Number(lastActiveRaw);
    if (Number.isFinite(lastActive) && Date.now() - lastActive > getSessionTimeoutMs()) {
      return { isOwner: false, reason: "session_expired" };
    }
  }

  return {
    isOwner: true,
    userId: user.id,
    email: user.email,
  };
}

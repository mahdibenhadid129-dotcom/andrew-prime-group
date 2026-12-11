import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_LAST_ACTIVE_COOKIE,
  ADMIN_ROUTE_PATH,
  getOwnerUserId,
  getSessionTimeoutMs,
  getSupabaseConfig,
} from "@/lib/supabase/config";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith(ADMIN_ROUTE_PATH)) {
    return NextResponse.next();
  }

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  // Strict privacy & indexing protection on the private owner route
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive, nosnippet");
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  response.headers.set("Pragma", "no-cache");

  const config = getSupabaseConfig();
  const ownerUserId = getOwnerUserId();

  // If Supabase or OWNER_USER_ID isn't configured yet, let the page render its secure locked state
  if (!config || !ownerUserId) {
    if (pathname !== ADMIN_ROUTE_PATH) {
      const url = request.nextUrl.clone();
      url.pathname = ADMIN_ROUTE_PATH;
      return NextResponse.redirect(url);
    }
    return response;
  }

  const supabase = createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options?: CookieOptions }[]) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({
          request: {
            headers: request.headers,
          },
        });
        response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive, nosnippet");
        response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
        response.headers.set("Pragma", "no-cache");
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isProd = process.env.NODE_ENV === "production";
  const timeoutMs = getSessionTimeoutMs();

  if (user) {
    const isOwner = user.id.toLowerCase() === ownerUserId;
    const lastActiveRaw = request.cookies.get(ADMIN_LAST_ACTIVE_COOKIE)?.value;
    const lastActive = lastActiveRaw ? Number(lastActiveRaw) : null;
    const isExpired =
      lastActive !== null &&
      Number.isFinite(lastActive) &&
      Date.now() - lastActive > timeoutMs;

    if (!isOwner || isExpired) {
      await supabase.auth.signOut();
      response.cookies.delete(ADMIN_LAST_ACTIVE_COOKIE);

      if (pathname !== ADMIN_ROUTE_PATH) {
        const redirectUrl = request.nextUrl.clone();
        redirectUrl.pathname = ADMIN_ROUTE_PATH;
        redirectUrl.search = isExpired ? "?reason=timeout" : "";
        return NextResponse.redirect(redirectUrl);
      }

      return response;
    }

    // Verified owner with active session — slide the inactivity window forward
    response.cookies.set(ADMIN_LAST_ACTIVE_COOKIE, String(Date.now()), {
      httpOnly: true,
      sameSite: "lax",
      secure: isProd,
      path: ADMIN_ROUTE_PATH,
      maxAge: Math.ceil(timeoutMs / 1000),
    });
  } else if (pathname !== ADMIN_ROUTE_PATH) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = ADMIN_ROUTE_PATH;
    return NextResponse.redirect(redirectUrl);
  }

  return response;
}

export const config = {
  matcher: ["/andrew-manage-9x74kp", "/andrew-manage-9x74kp/:path*"],
};

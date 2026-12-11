import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { leadSubmissionSchema } from "@/lib/sanitize";
import { createSupabaseAnonClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIpFromHeaders(request.headers);

    // Rate limit: max 6 lead submissions per 15 minutes per IP
    const rateCheck = checkRateLimit("public_leads", ip, 6, 15 * 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: "Too many submissions. Please wait a few minutes or contact us directly via WhatsApp or phone.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rateCheck.retryAfterSeconds) },
        }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ ok: false, error: "Invalid request payload." }, { status: 400 });
    }

    const parsed = leadSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || "Please check all required fields.";
      return NextResponse.json({ ok: false, error: firstIssue }, { status: 400 });
    }

    const data = parsed.data;

    // Silent honeypot: bots filling the hidden field get a silent 200 OK without touching the DB.
    // Note: No time-based check so fast mobile autofill is never rejected.
    if (data.website_url && data.website_url.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    const supabase = createSupabaseAnonClient();
    if (!supabase) {
      // Allow graceful local testing before .env.local is populated
      return NextResponse.json({ ok: true, preview: true });
    }

    // IMPORTANT: Do NOT chain .select() here!
    // The public anon role has INSERT-only permission on leads (NO SELECT policy).
    const { error } = await supabase.from("leads").insert({
      full_name: data.full_name,
      phone: data.phone,
      email: data.email,
      delivery_city: data.delivery_city,
      message: data.message,
      vehicle_id: data.vehicle_id || null,
      vehicle_name: data.vehicle_name || null,
      source: data.source,
      status: "new",
    });

    if (error) {
      return NextResponse.json(
        {
          ok: false,
          error: "We could not save your request right now. Please message us on WhatsApp or call us directly.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unexpected error. Please contact us via WhatsApp or phone." },
      { status: 500 }
    );
  }
}

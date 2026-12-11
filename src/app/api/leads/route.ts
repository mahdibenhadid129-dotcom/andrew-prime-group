import { NextRequest, NextResponse } from "next/server";
import { leadSubmissionSchema } from "@/lib/sanitize";
import { createSupabaseAnonClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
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

    const { full_name, phone, email, message, vehicle_title } = parsed.data;

    const supabase = createSupabaseAnonClient();
    if (!supabase) {
      return NextResponse.json({ ok: true, preview: true });
    }

    // Direct insert WITHOUT chaining .select() so public INSERT-only RLS succeeds cleanly
    const { error } = await supabase.from("leads").insert([
      {
        full_name,
        name: full_name,
        phone,
        email,
        message,
        vehicle_title,
      },
    ]);

    if (error) {
      // Fallback compatibility if the live DB still uses the earlier leads columns
      if (error.code === "42703" || error.code === "PGRST204") {
        const { error: fallbackError } = await supabase.from("leads").insert([
          {
            full_name,
            phone,
            email,
            message,
            vehicle_name: vehicle_title,
          },
        ]);

        if (!fallbackError) {
          return NextResponse.json({ ok: true }, { status: 201 });
        }
      }

      return NextResponse.json(
        {
          ok: false,
          error:
            "We could not save your request right now. Please message us on WhatsApp or call us directly.",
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

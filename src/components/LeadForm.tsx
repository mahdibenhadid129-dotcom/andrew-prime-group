"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import type { LeadSource, SiteSettings } from "@/lib/types";
import { buildWhatsAppUrl } from "@/lib/sanitize";
import { WhatsAppIcon } from "./WhatsAppIcon";

interface LeadFormProps {
  settings: SiteSettings;
  source: LeadSource;
  vehicleId?: string | null;
  vehicleName?: string | null;
  submitLabel?: string;
  compact?: boolean;
}

export function LeadForm({
  settings,
  source,
  vehicleId = null,
  vehicleName = null,
  submitLabel = "Submit Pre-Approval Request",
  compact = false,
}: LeadFormProps) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [deliveryCity, setDeliveryCity] = useState("");
  const [message, setMessage] = useState("");
  // Silent honeypot field (never reject based on submission speed)
  const [websiteUrl, setWebsiteUrl] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedInfo, setSubmittedInfo] = useState<{
    name: string;
    city: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          phone,
          email,
          delivery_city: deliveryCity,
          message,
          vehicle_id: vehicleId,
          vehicle_name: vehicleName,
          source,
          website_url: websiteUrl,
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok || !payload.ok) {
        setError(payload.error || "Unable to submit right now. Please try WhatsApp or Call.");
        return;
      }

      setSubmittedInfo({ name: fullName.trim(), city: deliveryCity.trim() });
      setFullName("");
      setPhone("");
      setEmail("");
      setDeliveryCity("");
      setMessage("");
      setWebsiteUrl("");
    } catch {
      setError("Network error. Please message us on WhatsApp or call us directly.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedInfo) {
    const followUpMessage = vehicleName
      ? `Hello ${settings.dealership_name}, my name is ${submittedInfo.name}. I just submitted an inquiry for the ${vehicleName}${submittedInfo.city ? ` (Delivery / Pickup: ${submittedInfo.city})` : ""}. Please let me know the next steps!`
      : `Hello ${settings.dealership_name}, my name is ${submittedInfo.name}. I just submitted a pre-approval request${submittedInfo.city ? ` from ${submittedInfo.city}` : ""}. I'd like to get started today!`;

    const waHref = buildWhatsAppUrl(settings.whatsapp_number, followUpMessage);

    return (
      <div className="rounded-xl border border-[#10B981]/35 bg-[#10B981]/10 p-5 text-center sm:p-6">
        <CheckCircle2 className="mx-auto h-10 w-10 text-[#10B981]" />
        <h4 className="mt-3 text-lg font-bold text-white">Request Received!</h4>
        <p className="mt-1.5 text-sm text-slate-300">
          Thank you, <span className="font-semibold text-white">{submittedInfo.name}</span>. Our
          team will reach out promptly. Want faster approval right now?
        </p>

        <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#10B981] px-5 py-3 text-sm font-bold text-white shadow-lg transition-colors hover:bg-[#059669] sm:w-auto"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span>Continue on WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => setSubmittedInfo(null)}
            className="text-xs font-semibold text-slate-400 underline-offset-4 hover:text-white hover:underline"
          >
            Submit another request
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Silent Honeypot Field */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          left: "-9999px",
          width: "1px",
          height: "1px",
          overflow: "hidden",
        }}
      >
        <label htmlFor={`website-url-${source}`}>Website</label>
        <input
          id={`website-url-${source}`}
          name="website_url"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={websiteUrl}
          onChange={(e) => setWebsiteUrl(e.target.value)}
        />
      </div>

      <div className={`grid grid-cols-1 gap-3.5 ${compact ? "" : "sm:grid-cols-2"}`}>
        <div>
          <label
            htmlFor={`lead-name-${source}`}
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
          >
            Full Name *
          </label>
          <input
            id={`lead-name-${source}`}
            type="text"
            required
            autoComplete="name"
            maxLength={120}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="John Anderson"
            className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3.5 text-sm text-white placeholder-slate-400 focus:border-[#EF4444] focus:outline-none focus:ring-1 focus:ring-[#EF4444]"
          />
        </div>

        <div>
          <label
            htmlFor={`lead-phone-${source}`}
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
          >
            Phone Number *
          </label>
          <input
            id={`lead-phone-${source}`}
            type="tel"
            required
            autoComplete="tel"
            maxLength={35}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+1 (469) 555-0192"
            className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3.5 text-sm text-white placeholder-slate-400 focus:border-[#EF4444] focus:outline-none focus:ring-1 focus:ring-[#EF4444]"
          />
        </div>

        <div>
          <label
            htmlFor={`lead-email-${source}`}
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
          >
            Email Address *
          </label>
          <input
            id={`lead-email-${source}`}
            type="email"
            required
            autoComplete="email"
            maxLength={160}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3.5 text-sm text-white placeholder-slate-400 focus:border-[#EF4444] focus:outline-none focus:ring-1 focus:ring-[#EF4444]"
          />
        </div>

        <div>
          <label
            htmlFor={`lead-city-${source}`}
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
          >
            Delivery City / Pickup Location
          </label>
          <input
            id={`lead-city-${source}`}
            type="text"
            autoComplete="address-level2"
            maxLength={120}
            value={deliveryCity}
            onChange={(e) => setDeliveryCity(e.target.value)}
            placeholder="Dallas, TX"
            className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3.5 text-sm text-white placeholder-slate-400 focus:border-[#EF4444] focus:outline-none focus:ring-1 focus:ring-[#EF4444]"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor={`lead-message-${source}`}
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
        >
          Message / Notes
        </label>
        <textarea
          id={`lead-message-${source}`}
          rows={compact ? 2 : 3}
          maxLength={2000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={
            vehicleName
              ? `I'm interested in the ${vehicleName}. Please contact me with pickup/delivery details.`
              : "Tell us which vehicle you're interested in, preferred pickup/delivery date, or any questions..."
          }
          className="w-full rounded-lg border border-white/15 bg-[#1B2434] px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-[#EF4444] focus:outline-none focus:ring-1 focus:ring-[#EF4444]"
        />
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-500/40 bg-red-950/50 px-3.5 py-2.5 text-xs font-medium text-red-200"
        >
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#DC2626] px-6 text-sm font-bold text-white shadow-lg shadow-red-950/50 transition-all hover:bg-[#EF4444] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Submitting...</span>
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            <span>{submitLabel}</span>
          </>
        )}
      </button>
    </form>
  );
}

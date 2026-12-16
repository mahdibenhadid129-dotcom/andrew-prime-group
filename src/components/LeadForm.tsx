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
  vehicleTitle?: string | null;
  submitLabel?: string;
  compact?: boolean;
}

export function LeadForm({
  settings,
  source,
  vehicleId = null,
  vehicleTitle = null,
  submitLabel = "Submit Collector Financing Inquiry",
  compact = false,
}: LeadFormProps) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedName, setSubmittedName] = useState<string | null>(null);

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
          message,
          vehicle_id: vehicleId,
          vehicle_title: vehicleTitle,
          source,
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok || !payload.ok) {
        setError(payload.error || "Unable to submit right now. Please reach us on WhatsApp or Email.");
        return;
      }

      setSubmittedName(fullName.trim());
      setFullName("");
      setPhone("");
      setEmail("");
      setMessage("");
    } catch {
      setError("Network error. Please message us on WhatsApp or email us directly.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedName) {
    const followUpMessage = vehicleTitle
      ? `Hello ${settings.dealership_name}, my name is ${submittedName}. I just submitted an inquiry for the ${vehicleTitle}. Please let me know the next steps and enclosed delivery options!`
      : `Hello ${settings.dealership_name}, my name is ${submittedName}. I just submitted a classic car financing request and would love to speak with Carlos!`;

    const waHref = buildWhatsAppUrl(settings.whatsapp_number, followUpMessage);

    return (
      <div className="rounded-xl border border-[#16A34A]/45 bg-[#16A34A]/12 p-5 text-center sm:p-6">
        <CheckCircle2 className="mx-auto h-10 w-10 text-[#22C55E]" />
        <h4 className="mt-3 text-lg font-bold text-[#F8FAFC]">Inquiry Received!</h4>
        <p className="mt-1.5 text-sm text-emerald-100/90">
          Thank you, <span className="font-semibold text-white">{submittedName}</span>. Carlos and
          our specialist team will reach out promptly. Want an immediate walkaround video?
        </p>

        <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#16A34A] px-5 py-3 text-sm font-bold text-white shadow-lg transition-colors hover:bg-[#15803D] sm:w-auto"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span>Continue on WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => setSubmittedName(null)}
            className="text-xs font-semibold text-[#CBD5E1] underline-offset-4 hover:text-white hover:underline"
          >
            Submit another inquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className={`grid grid-cols-1 gap-3.5 ${compact ? "" : "sm:grid-cols-2"}`}>
        <div>
          <label
            htmlFor={`lead-name-${source}`}
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#CBD5E1]"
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
            placeholder="Robert Callahan"
            className="h-11 w-full rounded-lg border border-[#272B33] bg-[#181B20] px-3.5 text-sm text-[#F8FAFC] placeholder-[#94A3B8]/60 focus:border-[#B91C1C] focus:outline-none focus:ring-1 focus:ring-[#B91C1C]"
          />
        </div>

        <div>
          <label
            htmlFor={`lead-phone-${source}`}
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#CBD5E1]"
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
            placeholder="+1 (227) 555-0192"
            className="h-11 w-full rounded-lg border border-[#272B33] bg-[#181B20] px-3.5 text-sm text-[#F8FAFC] placeholder-[#94A3B8]/60 focus:border-[#B91C1C] focus:outline-none focus:ring-1 focus:ring-[#B91C1C]"
          />
        </div>

        <div className={compact ? "" : "sm:col-span-2"}>
          <label
            htmlFor={`lead-email-${source}`}
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#CBD5E1]"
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
            placeholder="collector@example.com"
            className="h-11 w-full rounded-lg border border-[#272B33] bg-[#181B20] px-3.5 text-sm text-[#F8FAFC] placeholder-[#94A3B8]/60 focus:border-[#B91C1C] focus:outline-none focus:ring-1 focus:ring-[#B91C1C]"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor={`lead-message-${source}`}
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#CBD5E1]"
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
            vehicleTitle
              ? `I'm interested in the ${vehicleTitle}. Please send restoration documentation and nationwide enclosed delivery details.`
              : "Tell us which classic muscle car you're looking for, financing questions, or delivery state..."
          }
          className="w-full rounded-lg border border-[#272B33] bg-[#181B20] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#94A3B8]/60 focus:border-[#B91C1C] focus:outline-none focus:ring-1 focus:ring-[#B91C1C]"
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
        className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#B91C1C] px-6 text-sm font-bold text-white shadow-lg shadow-red-950/60 transition-all hover:bg-[#991B1B] disabled:cursor-not-allowed disabled:opacity-60"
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

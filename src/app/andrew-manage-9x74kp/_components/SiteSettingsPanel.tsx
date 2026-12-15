"use client";

import { useState, useTransition } from "react";
import {
  CheckCircle2,
  Edit3,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Star,
  Trash2,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { HeroSection } from "@/components/HeroSection";
import { MAX_IMAGE_SIZE_BYTES, resolveImageMimeType } from "@/lib/sanitize";
import type { SiteSettings, Testimonial } from "@/lib/types";
import {
  deleteTestimonialAction,
  saveSiteSettingsAction,
  saveTestimonialAction,
  uploadBrandMediaAction,
} from "../actions";

interface SiteSettingsPanelProps {
  settings: SiteSettings;
  testimonials: Testimonial[];
  onSettingsSaved: (next: SiteSettings) => void;
  onTestimonialsChange: (next: Testimonial[]) => void;
}

export function SiteSettingsPanel({
  settings,
  testimonials,
  onSettingsSaved,
  onTestimonialsChange,
}: SiteSettingsPanelProps) {
  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [uploadingField, setUploadingField] = useState<"logo" | "hero" | null>(null);
  const [settingsMsg, setSettingsMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [isSavingSettings, startSaveSettings] = useTransition();

  // Testimonial editor state
  const [editingTId, setEditingTId] = useState<string | null>(null);
  const [tName, setTName] = useState("");
  const [tVehicle, setTVehicle] = useState("");
  const [tLocation, setTLocation] = useState("");
  const [tQuote, setTQuote] = useState("");
  const [tRating, setTRating] = useState(5);
  const [tPublished, setTPublished] = useState(true);
  const [tMsg, setTMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [isSavingT, startSaveT] = useTransition();

  const handleImageUpload = async (
    field: "logo" | "hero",
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSettingsMsg(null);

    if (!resolveImageMimeType(file.type, file.name)) {
      setSettingsMsg({ type: "err", text: "Only JPG, PNG, and WebP images are allowed." });
      e.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setSettingsMsg({ type: "err", text: "Image exceeds the 5 MB size limit." });
      e.target.value = "";
      return;
    }

    // Immediate local object-URL preview while uploading
    const localPreviewUrl = URL.createObjectURL(file);
    const previousUrl = field === "logo" ? draft.logo_url : draft.hero_bg_url;
    setDraft((prev) =>
      field === "logo"
        ? { ...prev, logo_url: localPreviewUrl }
        : { ...prev, hero_bg_url: localPreviewUrl }
    );

    setUploadingField(field);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("field", field);

      const res = await uploadBrandMediaAction(fd);
      if (!res.ok || !res.data?.url) {
        // Revert preview if upload failed
        setDraft((prev) =>
          field === "logo"
            ? { ...prev, logo_url: previousUrl }
            : { ...prev, hero_bg_url: previousUrl }
        );
        setSettingsMsg({ type: "err", text: res.error || "Upload failed." });
        return;
      }

      const uploadedUrl = res.data.url;
      setDraft((prev) => ({
        ...prev,
        ...(field === "logo" ? { logo_url: uploadedUrl } : { hero_bg_url: uploadedUrl }),
      }));
      if (res.data.settings) {
        onSettingsSaved(res.data.settings);
      }
      setSettingsMsg({
        type: "ok",
        text:
          field === "logo"
            ? "Custom logo uploaded and published live to your storefront!"
            : "Custom hero cover uploaded and published live to your storefront!",
      });
    } finally {
      URL.revokeObjectURL(localPreviewUrl);
      setUploadingField(null);
      e.target.value = "";
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsMsg(null);
    startSaveSettings(async () => {
      const res = await saveSiteSettingsAction(draft);
      if (!res.ok || !res.data) {
        setSettingsMsg({ type: "err", text: res.error || "Failed to save settings." });
        return;
      }
      setDraft(res.data);
      onSettingsSaved(res.data);
      setSettingsMsg({ type: "ok", text: "Site settings published to live storefront." });
    });
  };

  const resetTestimonialForm = () => {
    setEditingTId(null);
    setTName("");
    setTVehicle("");
    setTLocation("");
    setTQuote("");
    setTRating(5);
    setTPublished(true);
  };

  const handleEditTestimonial = (item: Testimonial) => {
    setEditingTId(item.id);
    setTName(item.customer_name);
    setTVehicle(item.vehicle_purchased);
    setTLocation(item.location);
    setTQuote(item.quote);
    setTRating(item.rating);
    setTPublished(item.is_published);
    setTMsg(null);
  };

  const handleSaveTestimonial = (e: React.FormEvent) => {
    e.preventDefault();
    setTMsg(null);
    startSaveT(async () => {
      const res = await saveTestimonialAction(editingTId, {
        customer_name: tName,
        vehicle_purchased: tVehicle,
        location: tLocation,
        quote: tQuote,
        rating: tRating,
        is_published: tPublished,
      });

      if (!res.ok || !res.data) {
        setTMsg({ type: "err", text: res.error || "Could not save testimonial." });
        return;
      }

      const saved = res.data;
      if (editingTId) {
        onTestimonialsChange(testimonials.map((t) => (t.id === saved.id ? saved : t)));
      } else {
        onTestimonialsChange([saved, ...testimonials]);
      }
      resetTestimonialForm();
      setTMsg({ type: "ok", text: "Testimonial saved." });
    });
  };

  const handleDeleteTestimonial = (id: string) => {
    if (!confirm("Delete this customer testimonial?")) return;
    startSaveT(async () => {
      const res = await deleteTestimonialAction(id);
      if (res.ok) {
        onTestimonialsChange(testimonials.filter((t) => t.id !== id));
        if (editingTId === id) resetTestimonialForm();
      } else {
        setTMsg({ type: "err", text: res.error || "Could not delete testimonial." });
      }
    });
  };

  const claimRows: Array<{
    label: string;
    textKey: keyof SiteSettings;
    visibleKey: keyof SiteSettings;
  }> = [
    {
      label: "Verified Business Badge",
      textKey: "claim_verified_business_text",
      visibleKey: "claim_verified_business_visible",
    },
    {
      label: "Down Payments Claim",
      textKey: "claim_down_payments_text",
      visibleKey: "claim_down_payments_visible",
    },
    {
      label: "Fast & Transparent Deals Claim",
      textKey: "claim_fast_deals_text",
      visibleKey: "claim_fast_deals_visible",
    },
    {
      label: "Immediate Pickup Claim",
      textKey: "claim_immediate_pickup_text",
      visibleKey: "claim_immediate_pickup_visible",
    },
    {
      label: "Easy Approval Claim",
      textKey: "claim_easy_approval_text",
      visibleKey: "claim_easy_approval_visible",
    },
    {
      label: "Excellence & Integrity Guaranteed",
      textKey: "claim_excellence_guaranteed_text",
      visibleKey: "claim_excellence_guaranteed_visible",
    },
    {
      label: "Warranty Included (Hero & Vehicle Cards)",
      textKey: "claim_warranty_text",
      visibleKey: "claim_warranty_visible",
    },
  ];

  return (
    <div className="space-y-8">
      {/* LIVE HERO & BRAND PREVIEW BEFORE SAVING */}
      <div className="rounded-2xl border border-white/10 bg-[#111827] p-4 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-white">
              Live Brand &amp; Hero Preview
            </h2>
            <p className="text-xs text-slate-400">
              Preview your logo, hero background image, headline, and claims before saving.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#090D16] px-3.5 py-2">
            <BrandLogo
              logoUrl={draft.logo_url}
              dealershipName={draft.dealership_name}
              size="sm"
            />
            <div className="leading-tight">
              <span className="block text-xs font-extrabold text-white">
                {draft.dealership_name}
              </span>
              <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                {draft.tagline}
              </span>
            </div>
          </div>
        </div>

        <HeroSection settings={draft} previewMode />
      </div>

      {/* SITE SETTINGS FORM */}
      <form
        onSubmit={handleSaveSettings}
        className="space-y-6 rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6"
      >
        <h2 className="text-lg font-extrabold text-white">Brand, Contact &amp; Media</h2>

        {/* Logo & Hero Background Uploads */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#090D16] p-4">
            <div className="flex items-center gap-3">
              <BrandLogo
                logoUrl={draft.logo_url}
                dealershipName={draft.dealership_name}
                size="md"
              />
              <div>
                <div className="text-sm font-bold text-white">Dealership Logo</div>
                <div className="text-xs text-slate-400">JPG / PNG / WebP, max 5 MB</div>
              </div>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-[#1B2434] px-3 py-2 text-xs font-bold text-white hover:border-[#EF4444]">
              {uploadingField === "logo" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ImagePlus className="h-4 w-4" />
              )}
              <span>Change Logo</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={uploadingField !== null}
                onChange={(e) => handleImageUpload("logo", e)}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#090D16] p-4">
            <div>
              <div className="text-sm font-bold text-white">Hero Background Photo</div>
              <div className="text-xs text-slate-400">JPG / PNG / WebP, max 5 MB</div>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-[#1B2434] px-3 py-2 text-xs font-bold text-white hover:border-[#EF4444]">
              {uploadingField === "hero" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ImagePlus className="h-4 w-4" />
              )}
              <span>Change Hero Photo</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={uploadingField !== null}
                onChange={(e) => handleImageUpload("hero", e)}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Brand & Contact Fields */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Dealership Name
            </label>
            <input
              type="text"
              required
              value={draft.dealership_name}
              onChange={(e) => setDraft({ ...draft, dealership_name: e.target.value })}
              className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3.5 text-sm text-white focus:border-[#EF4444] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Tagline
            </label>
            <input
              type="text"
              value={draft.tagline}
              onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
              className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3.5 text-sm text-white focus:border-[#EF4444] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Email
            </label>
            <input
              type="email"
              required
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3.5 text-sm text-white focus:border-[#EF4444] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Phone Display
            </label>
            <input
              type="text"
              value={draft.phone_display}
              onChange={(e) => setDraft({ ...draft, phone_display: e.target.value })}
              className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3.5 text-sm text-white focus:border-[#EF4444] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Phone Tel Link (+1...)
            </label>
            <input
              type="text"
              value={draft.phone_tel}
              onChange={(e) => setDraft({ ...draft, phone_tel: e.target.value })}
              className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3.5 text-sm text-white focus:border-[#EF4444] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              WhatsApp Number (digits only)
            </label>
            <input
              type="text"
              value={draft.whatsapp_number}
              onChange={(e) => setDraft({ ...draft, whatsapp_number: e.target.value })}
              className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3.5 text-sm text-white focus:border-[#EF4444] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Social Handle
            </label>
            <input
              type="text"
              value={draft.social_handle}
              onChange={(e) => setDraft({ ...draft, social_handle: e.target.value })}
              className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3.5 text-sm text-white focus:border-[#EF4444] focus:outline-none"
            />
          </div>

          <div className="flex items-end sm:col-span-2">
            <label className="flex h-11 w-full cursor-pointer items-center gap-3 rounded-lg border border-white/15 bg-[#090D16] px-3.5">
              <input
                type="checkbox"
                checked={draft.hide_sold_vehicles}
                onChange={(e) => setDraft({ ...draft, hide_sold_vehicles: e.target.checked })}
                className="h-4 w-4 accent-[#DC2626]"
              />
              <span className="text-xs font-bold text-slate-200">
                Hide SOLD vehicles from public inventory
              </span>
            </label>
          </div>
        </div>

        {/* Hero Copy */}
        <div className="border-t border-white/10 pt-5">
          <h3 className="text-base font-extrabold text-white">Hero Headline &amp; Copy</h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Headline Line 1
              </label>
              <input
                type="text"
                value={draft.hero_headline_line1}
                onChange={(e) => setDraft({ ...draft, hero_headline_line1: e.target.value })}
                className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3 text-sm text-white focus:border-[#EF4444] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Headline Line 2
              </label>
              <input
                type="text"
                value={draft.hero_headline_line2}
                onChange={(e) => setDraft({ ...draft, hero_headline_line2: e.target.value })}
                className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3 text-sm text-white focus:border-[#EF4444] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Line 3 Prefix
              </label>
              <input
                type="text"
                value={draft.hero_headline_line3_prefix}
                onChange={(e) =>
                  setDraft({ ...draft, hero_headline_line3_prefix: e.target.value })
                }
                className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3 text-sm text-white focus:border-[#EF4444] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Crimson Accent Word
              </label>
              <input
                type="text"
                value={draft.hero_headline_accent}
                onChange={(e) => setDraft({ ...draft, hero_headline_accent: e.target.value })}
                className="h-11 w-full rounded-lg border border-[#1E293B] bg-[#18222C] px-3 text-sm text-[#10B981] font-bold focus:border-[#10B981] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Hero Subtitle
              </label>
              <input
                type="text"
                value={draft.hero_subtitle}
                onChange={(e) => setDraft({ ...draft, hero_subtitle: e.target.value })}
                className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3.5 text-sm text-white focus:border-[#EF4444] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Hero Contact Tagline
              </label>
              <input
                type="text"
                value={draft.hero_tagline_line}
                onChange={(e) => setDraft({ ...draft, hero_tagline_line: e.target.value })}
                className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3.5 text-sm text-white focus:border-[#EF4444] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Editable & Individually Hideable Hero & Trust Claims */}
        <div className="border-t border-white/10 pt-5">
          <h3 className="text-base font-extrabold text-white">
            Hero Claims &amp; Trust Badges (Individually Editable &amp; Hideable)
          </h3>
          <div className="mt-4 space-y-3">
            {claimRows.map((row) => (
              <div
                key={String(row.textKey)}
                className="flex flex-col gap-2 rounded-xl border border-white/10 bg-[#090D16] p-3 sm:flex-row sm:items-center sm:gap-4"
              >
                <label className="flex w-64 shrink-0 cursor-pointer items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={Boolean(draft[row.visibleKey])}
                    onChange={(e) =>
                      setDraft({ ...draft, [row.visibleKey]: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#10B981]"
                  />
                  <span className="text-xs font-bold text-slate-200">{row.label}</span>
                </label>
                <input
                  type="text"
                  value={String(draft[row.textKey] ?? "")}
                  onChange={(e) => setDraft({ ...draft, [row.textKey]: e.target.value })}
                  disabled={!draft[row.visibleKey]}
                  className="h-10 flex-1 rounded-lg border border-white/15 bg-[#1B2434] px-3 text-sm text-white focus:border-[#EF4444] focus:outline-none disabled:opacity-45"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Disclaimer */}
        <div className="border-t border-white/10 pt-5">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
            Financing Disclaimer (Footer &amp; Vehicle Detail Modal)
          </label>
          <textarea
            rows={2}
            value={draft.disclaimer_text}
            onChange={(e) => setDraft({ ...draft, disclaimer_text: e.target.value })}
            className="w-full rounded-lg border border-white/15 bg-[#1B2434] px-3.5 py-2.5 text-sm text-white focus:border-[#EF4444] focus:outline-none"
          />
        </div>

        {settingsMsg && (
          <div
            className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-xs font-semibold ${
              settingsMsg.type === "ok"
                ? "border-[#10B981]/40 bg-[#10B981]/10 text-[#10B981]"
                : "border-red-500/40 bg-red-950/50 text-red-200"
            }`}
          >
            {settingsMsg.type === "ok" && <CheckCircle2 className="h-4 w-4 shrink-0" />}
            <span>{settingsMsg.text}</span>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSavingSettings || uploadingField !== null}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#059669] px-6 text-sm font-bold text-white shadow-lg hover:bg-[#047857] disabled:opacity-50"
          >
            {isSavingSettings ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Saving Settings...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Save Site Settings</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* REAL CUSTOMER TESTIMONIALS MANAGER */}
      <div className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-white">Customer Testimonials</h2>
            <p className="mt-1 text-xs text-slate-400">
              Only real customer reviews you add and publish here appear on the public site. When
              empty, the Testimonials section and nav link are automatically hidden.
            </p>
          </div>
          <span className="rounded-full border border-white/10 bg-[#090D16] px-3 py-1 text-xs font-bold text-slate-300">
            {testimonials.filter((t) => t.is_published).length} Published
          </span>
        </div>

        {/* Add / Edit Testimonial Form */}
        <form
          onSubmit={handleSaveTestimonial}
          className="mt-5 space-y-4 rounded-xl border border-white/10 bg-[#090D16] p-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">
              {editingTId ? "Edit Testimonial" : "Add Verified Customer Testimonial"}
            </h3>
            {editingTId && (
              <button
                type="button"
                onClick={resetTestimonialForm}
                className="text-xs font-semibold text-slate-400 hover:text-white"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              required
              value={tName}
              onChange={(e) => setTName(e.target.value)}
              placeholder="Customer Name *"
              className="h-10 rounded-lg border border-white/15 bg-[#1B2434] px-3 text-sm text-white placeholder-slate-500 focus:border-[#EF4444] focus:outline-none"
            />
            <input
              type="text"
              value={tVehicle}
              onChange={(e) => setTVehicle(e.target.value)}
              placeholder="Vehicle Purchased (e.g., 2022 Kia K5)"
              className="h-10 rounded-lg border border-white/15 bg-[#1B2434] px-3 text-sm text-white placeholder-slate-500 focus:border-[#EF4444] focus:outline-none"
            />
            <input
              type="text"
              value={tLocation}
              onChange={(e) => setTLocation(e.target.value)}
              placeholder="City / State (e.g., Dallas, TX)"
              className="h-10 rounded-lg border border-white/15 bg-[#1B2434] px-3 text-sm text-white placeholder-slate-500 focus:border-[#EF4444] focus:outline-none"
            />
            <select
              value={tRating}
              onChange={(e) => setTRating(Number(e.target.value))}
              className="h-10 rounded-lg border border-white/15 bg-[#1B2434] px-3 text-sm text-white focus:border-[#EF4444] focus:outline-none"
            >
              <option value={5}>5 Stars</option>
              <option value={4}>4 Stars</option>
              <option value={3}>3 Stars</option>
              <option value={2}>2 Stars</option>
              <option value={1}>1 Star</option>
            </select>
          </div>

          <textarea
            rows={3}
            required
            value={tQuote}
            onChange={(e) => setTQuote(e.target.value)}
            placeholder="Customer's real review..."
            className="w-full rounded-lg border border-white/15 bg-[#1B2434] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#EF4444] focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-300">
              <input
                type="checkbox"
                checked={tPublished}
                onChange={(e) => setTPublished(e.target.checked)}
                className="h-4 w-4 accent-[#10B981]"
              />
              <span>Published on public site</span>
            </label>

            <button
              type="submit"
              disabled={isSavingT}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#059669] px-4 text-xs font-bold text-white hover:bg-[#047857] disabled:opacity-50"
            >
              {isSavingT ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              <span>{editingTId ? "Update Testimonial" : "Add Testimonial"}</span>
            </button>
          </div>

          {tMsg && (
            <div
              className={`text-xs font-semibold ${
                tMsg.type === "ok" ? "text-[#10B981]" : "text-red-400"
              }`}
            >
              {tMsg.text}
            </div>
          )}
        </form>

        {/* Existing Testimonials List */}
        {testimonials.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#090D16] p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 text-amber-400">
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-amber-400" />
                      ))}
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        t.is_published
                          ? "bg-[#10B981]/20 text-[#10B981]"
                          : "bg-slate-700 text-slate-300"
                      }`}
                    >
                      {t.is_published ? "Published" : "Hidden"}
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm text-slate-200">&ldquo;{t.quote}&rdquo;</p>
                  <div className="mt-3 text-xs font-bold text-white">{t.customer_name}</div>
                  {(t.vehicle_purchased || t.location) && (
                    <div className="text-[11px] text-slate-400">
                      {[t.vehicle_purchased, t.location].filter(Boolean).join(" • ")}
                    </div>
                  )}
                </div>

                <div className="mt-4 flex justify-end gap-2 border-t border-white/10 pt-3">
                  <button
                    type="button"
                    onClick={() => handleEditTestimonial(t)}
                    className="inline-flex items-center gap-1 rounded-md border border-white/15 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/5"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteTestimonial(t.id)}
                    className="inline-flex items-center gap-1 rounded-md border border-red-500/30 bg-red-950/30 px-2.5 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-950/60"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-xs text-slate-500">
            No customer testimonials yet. The public Testimonials section is currently hidden.
          </p>
        )}
      </div>
    </div>
  );
}

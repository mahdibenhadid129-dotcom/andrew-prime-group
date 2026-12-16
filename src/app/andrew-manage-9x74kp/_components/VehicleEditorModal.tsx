"use client";

import { useState, useTransition } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Loader2,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { VehicleCard } from "@/components/VehicleCard";
import { MAX_IMAGE_SIZE_BYTES, resolveImageMimeType } from "@/lib/sanitize";
import type { SiteSettings, Vehicle, VehicleStatus } from "@/lib/types";
import { saveVehicleAction, uploadAdminImageAction } from "../actions";

interface VehicleEditorModalProps {
  vehicle: Vehicle | null; // null = creating new vehicle
  settings: SiteSettings;
  onClose: () => void;
  onSaved: (saved: Vehicle, samplesCleared?: boolean) => void;
}

export function VehicleEditorModal({
  vehicle,
  settings,
  onClose,
  onSaved,
}: VehicleEditorModalProps) {
  const [name, setName] = useState(vehicle?.name || "");
  const [year, setYear] = useState(String(vehicle?.year || new Date().getFullYear()));
  const [make, setMake] = useState(vehicle?.make || "");
  const [model, setModel] = useState(vehicle?.model || "");
  const [fullPrice, setFullPrice] = useState(
    vehicle ? String(vehicle.full_price) : ""
  );
  const [downPayment, setDownPayment] = useState(
    vehicle ? String(vehicle.down_payment) : ""
  );
  const [monthlyPayment, setMonthlyPayment] = useState(
    vehicle?.monthly_payment ? String(vehicle.monthly_payment) : ""
  );
  const [loanTerm, setLoanTerm] = useState(vehicle?.loan_term || "24 Months");
  const [specsLine, setSpecsLine] = useState(vehicle?.specs_line || "");
  const [mileage, setMileage] = useState(vehicle?.mileage || "");
  const [transmission, setTransmission] = useState(
    vehicle?.transmission || "Automatic"
  );
  const [engine, setEngine] = useState(vehicle?.engine || "");
  const [drivetrain, setDrivetrain] = useState(vehicle?.drivetrain || "");
  const [exteriorColor, setExteriorColor] = useState(vehicle?.exterior_color || "");
  const [interiorColor, setInteriorColor] = useState(vehicle?.interior_color || "");
  const [vin, setVin] = useState(vehicle?.vin || "");
  const [images, setImages] = useState<string[]>(vehicle?.images || []);
  const [isFeatured, setIsFeatured] = useState(vehicle?.is_featured || false);
  const [status, setStatus] = useState<VehicleStatus>(
    vehicle?.status || "available"
  );

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setError(null);
    setUploading(true);

    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        if (!resolveImageMimeType(file.type, file.name)) {
          setError(`"${file.name}" rejected: only JPG, PNG, and WebP images are allowed.`);
          continue;
        }
        if (file.size > MAX_IMAGE_SIZE_BYTES) {
          setError(`"${file.name}" exceeds the 5 MB file size limit.`);
          continue;
        }

        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", "vehicles");

        const res = await uploadAdminImageAction(fd);
        if (!res.ok || !res.data?.url) {
          setError(res.error || `Failed to upload ${file.name}.`);
          continue;
        }
        uploadedUrls.push(res.data.url);
      }

      if (uploadedUrls.length > 0) {
        setImages((prev) => [...prev, ...uploadedUrls].slice(0, 12));
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const moveImage = (index: number, direction: -1 | 1) => {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= images.length) return;
    const copy = [...images];
    const temp = copy[index];
    copy[index] = copy[nextIdx];
    copy[nextIdx] = temp;
    setImages(copy);
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const res = await saveVehicleAction(vehicle?.id || null, {
        name,
        year: Number(year),
        make,
        model,
        full_price: Number(fullPrice || 0),
        down_payment: Number(downPayment || 0),
        monthly_payment: monthlyPayment.trim() === "" ? null : Number(monthlyPayment),
        loan_term: loanTerm.trim() || null,
        specs_line: specsLine,
        mileage,
        transmission,
        engine,
        drivetrain,
        exterior_color: exteriorColor,
        interior_color: interiorColor,
        vin,
        images,
        is_featured: isFeatured,
        status,
        is_sample: false,
        sort_order: vehicle?.sort_order ?? 0,
      });

      if (!res.ok || !res.data) {
        setError(res.error || "Could not save vehicle.");
        return;
      }

      onSaved(res.data, res.samplesCleared);
    });
  };

  // Live preview object for VehicleCard
  const previewVehicle: Vehicle = {
    id: vehicle?.id || "preview",
    name: name.trim() || "Vehicle Title (No Year)",
    year: Number(year) || 2022,
    make: make.trim() || "Make",
    model: model.trim() || "Model",
    full_price: Number(fullPrice) || 0,
    down_payment: Number(downPayment) || 0,
    monthly_payment:
      monthlyPayment.trim() !== "" && Number(monthlyPayment) > 0
        ? Number(monthlyPayment)
        : null,
    loan_term: loanTerm || null,
    specs_line: specsLine.trim() || "Low Mileage • Fully Inspected",
    mileage,
    transmission,
    engine,
    drivetrain,
    exterior_color: exteriorColor,
    interior_color: interiorColor,
    vin,
    images,
    is_featured: isFeatured,
    status,
    is_sample: false,
    sort_order: 0,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={vehicle ? "Edit Vehicle" : "Add Vehicle"}
    >
      <div className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0F172A] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#090D16] px-5 py-4">
          <div>
            <h2 className="text-lg font-extrabold text-white">
              {vehicle ? "Edit Vehicle" : "Add New Vehicle"}
            </h2>
            <p className="text-xs text-slate-400">
              Card title should exclude the year — year is stored separately for search and detail
              modal.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#111827] text-slate-300 hover:text-white"
            aria-label="Close editor"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-5">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Form Fields */}
            <div className="space-y-5 lg:col-span-8">
              {/* Primary Identity */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Vehicle Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., 1969 Dodge Charger R/T"
                    className="h-11 w-full rounded-lg border border-[#272B33] bg-[#181B20] px-3.5 text-sm text-[#F8FAFC] placeholder-slate-500 focus:border-[#B91C1C] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Year *
                  </label>
                  <input
                    type="number"
                    required
                    min={1920}
                    max={2035}
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="h-11 w-full rounded-lg border border-[#272B33] bg-[#181B20] px-3.5 text-sm text-[#F8FAFC] focus:border-[#B91C1C] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as VehicleStatus)}
                    className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3.5 text-sm text-white focus:border-[#EF4444] focus:outline-none"
                  >
                    <option value="available">Available</option>
                    <option value="pending">Pending</option>
                    <option value="sold">Sold</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Make *
                  </label>
                  <input
                    type="text"
                    required
                    value={make}
                    onChange={(e) => setMake(e.target.value)}
                    placeholder="Kia"
                    className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3.5 text-sm text-white focus:border-[#EF4444] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Model *
                  </label>
                  <input
                    type="text"
                    required
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="K5"
                    className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3.5 text-sm text-white focus:border-[#EF4444] focus:outline-none"
                  />
                </div>
              </div>

              {/* Pricing */}
              <div className="grid grid-cols-1 gap-3.5 rounded-xl border border-white/10 bg-[#111827] p-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Full Price ($) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={fullPrice}
                    onChange={(e) => setFullPrice(e.target.value)}
                    placeholder="5000"
                    className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3 text-sm text-white focus:border-[#EF4444] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Down Payment ($) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={downPayment}
                    onChange={(e) => setDownPayment(e.target.value)}
                    placeholder="500"
                    className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3 text-sm text-white focus:border-[#EF4444] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Monthly ($ optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={monthlyPayment}
                    onChange={(e) => setMonthlyPayment(e.target.value)}
                    placeholder="Leave blank to hide"
                    className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3 text-sm text-white placeholder-slate-500 focus:border-[#EF4444] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Loan Term
                  </label>
                  <input
                    type="text"
                    value={loanTerm}
                    onChange={(e) => setLoanTerm(e.target.value)}
                    placeholder="24 Months"
                    className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3 text-sm text-white focus:border-[#EF4444] focus:outline-none"
                  />
                </div>
              </div>

              {/* Specs & Details */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Card Specs Line (Single Line)
                  </label>
                  <input
                    type="text"
                    value={specsLine}
                    onChange={(e) => setSpecsLine(e.target.value)}
                    placeholder="Low Mileage • Fully Inspected"
                    className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3.5 text-sm text-white focus:border-[#EF4444] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Mileage
                  </label>
                  <input
                    type="text"
                    value={mileage}
                    onChange={(e) => setMileage(e.target.value)}
                    placeholder="42,150 mi"
                    className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3.5 text-sm text-white focus:border-[#EF4444] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Transmission
                  </label>
                  <input
                    type="text"
                    value={transmission}
                    onChange={(e) => setTransmission(e.target.value)}
                    placeholder="8-Speed Automatic"
                    className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3.5 text-sm text-white focus:border-[#EF4444] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Engine
                  </label>
                  <input
                    type="text"
                    value={engine}
                    onChange={(e) => setEngine(e.target.value)}
                    placeholder="3.0L V6 Twin-Turbo"
                    className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3.5 text-sm text-white focus:border-[#EF4444] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Drivetrain
                  </label>
                  <input
                    type="text"
                    value={drivetrain}
                    onChange={(e) => setDrivetrain(e.target.value)}
                    placeholder="AWD / RWD / FWD"
                    className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3.5 text-sm text-white focus:border-[#EF4444] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Exterior Color
                  </label>
                  <input
                    type="text"
                    value={exteriorColor}
                    onChange={(e) => setExteriorColor(e.target.value)}
                    placeholder="Obsidian Black"
                    className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3.5 text-sm text-white focus:border-[#EF4444] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Interior Color
                  </label>
                  <input
                    type="text"
                    value={interiorColor}
                    onChange={(e) => setInteriorColor(e.target.value)}
                    placeholder="Black Leather"
                    className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3.5 text-sm text-white focus:border-[#EF4444] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    VIN
                  </label>
                  <input
                    type="text"
                    value={vin}
                    onChange={(e) => setVin(e.target.value.toUpperCase())}
                    placeholder="17-character VIN"
                    className="h-11 w-full rounded-lg border border-white/15 bg-[#1B2434] px-3.5 font-mono text-sm text-white focus:border-[#EF4444] focus:outline-none"
                  />
                </div>
              </div>

              {/* Featured Toggle */}
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-[#111827] px-4 py-3">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 accent-[#DC2626]"
                />
                <div>
                  <span className="block text-sm font-bold text-white">
                    Show in Featured Deals
                  </span>
                  <span className="block text-xs text-slate-400">
                    Highlight this vehicle in the top &ldquo;FEATURED DEALS – READY TO DRIVE
                    TODAY&rdquo; row.
                  </span>
                </div>
              </label>

              {/* Multi-Photo Upload to Supabase Storage */}
              <div className="rounded-xl border border-white/10 bg-[#111827] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-white">Vehicle Photos</h3>
                    <p className="text-xs text-slate-400">
                      JPG, PNG, or WebP only (max 5 MB each). First photo is the card cover.
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#B91C1C] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#991B1B]">
                    {uploading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <ImagePlus className="h-4 w-4" />
                        <span>Upload Photos</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      disabled={uploading}
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {images.length > 0 ? (
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                    {images.map((url, idx) => (
                      <div
                        key={`${url}-${idx}`}
                        className="group relative overflow-hidden rounded-lg border border-white/15 bg-[#090D16]"
                      >
                        <div className="aspect-[16/10] w-full">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={url}
                            alt={`Vehicle photo ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        {idx === 0 && (
                          <span className="absolute left-1.5 top-1.5 rounded bg-[#DC2626] px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                            Cover
                          </span>
                        )}
                        <div className="flex items-center justify-between gap-1 bg-[#090D16]/90 px-2 py-1.5">
                          <div className="flex gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveImage(idx, -1)}
                              className="rounded p-1 text-slate-300 hover:bg-white/10 disabled:opacity-30"
                              title="Move left"
                            >
                              <ArrowLeft className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === images.length - 1}
                              onClick={() => moveImage(idx, 1)}
                              className="rounded p-1 text-slate-300 hover:bg-white/10 disabled:opacity-30"
                              title="Move right"
                            >
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeImage(idx)}
                            className="rounded p-1 text-red-400 hover:bg-red-950/60"
                            title="Remove photo"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-slate-500">
                    No photos uploaded yet. A clean placeholder will be displayed until you add
                    photos.
                  </p>
                )}
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-500/40 bg-red-950/50 px-4 py-3 text-xs font-medium text-red-200"
                >
                  {error}
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-11 rounded-lg border border-white/15 px-5 text-sm font-semibold text-slate-300 hover:bg-white/5 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending || uploading}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#B91C1C] px-6 text-sm font-bold text-white shadow-lg hover:bg-[#991B1B] disabled:opacity-50"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      <span>{vehicle ? "Save Changes" : "Publish Vehicle"}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Live Card Preview */}
            <div className="lg:col-span-4">
              <div className="sticky top-0 rounded-2xl border border-white/10 bg-[#090D16] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#DC2626]">
                    Live Card Preview
                  </span>
                  <span className="text-[11px] text-slate-400">Public View</span>
                </div>
                <VehicleCard
                  vehicle={previewVehicle}
                  settings={settings}
                  previewMode
                />
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

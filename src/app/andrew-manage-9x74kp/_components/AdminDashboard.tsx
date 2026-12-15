"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Car,
  Copy,
  Edit3,
  ExternalLink,
  Inbox,
  Loader2,
  LogOut,
  Phone,
  Plus,
  Settings,
  Star,
  Trash2,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { buildSmsHref, buildWhatsAppUrl, formatCurrency } from "@/lib/sanitize";
import type {
  Lead,
  LeadStatus,
  SiteSettings,
  Testimonial,
  Vehicle,
  VehicleStatus,
} from "@/lib/types";
import {
  adminLogoutAction,
  deleteAllSampleVehiclesAction,
  deleteLeadAction,
  deleteVehicleAction,
  duplicateVehicleAction,
  quickUpdateVehicleAction,
  restoreSampleVehiclesAction,
  updateLeadStatusAction,
} from "../actions";
import { SiteSettingsPanel } from "./SiteSettingsPanel";
import { VehicleEditorModal } from "./VehicleEditorModal";

interface AdminDashboardProps {
  ownerEmail: string;
  sessionTimeoutMs: number;
  initialSettings: SiteSettings;
  initialVehicles: Vehicle[];
  initialLeads: Lead[];
  initialTestimonials: Testimonial[];
}

type AdminTab = "inventory" | "leads" | "settings";

export function AdminDashboard({
  ownerEmail,
  sessionTimeoutMs,
  initialSettings,
  initialVehicles,
  initialLeads,
  initialTestimonials,
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("inventory");
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [vehicles, setVehicles] = useState<Vehicle[]>(initialVehicles);
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(initialTestimonials);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [leadFilter, setLeadFilter] = useState<"all" | LeadStatus>("all");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Client-side inactivity auto-timeout synced with server cookie timeout
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const resetTimer = () => {
      clearTimeout(timer);
      timer = setTimeout(async () => {
        await adminLogoutAction();
        router.replace("/andrew-manage-9x74kp?reason=timeout");
        router.refresh();
      }, sessionTimeoutMs);
    };

    const events = ["mousemove", "keydown", "click", "scroll", "touchstart"];
    events.forEach((evt) => window.addEventListener(evt, resetTimer, { passive: true }));
    resetTimer();

    return () => {
      clearTimeout(timer);
      events.forEach((evt) => window.removeEventListener(evt, resetTimer));
    };
  }, [sessionTimeoutMs, router]);

  const sampleCount = useMemo(
    () => vehicles.filter((v) => v.is_sample).length,
    [vehicles]
  );

  const newLeadsCount = useMemo(
    () => leads.filter((l) => l.status === "new").length,
    [leads]
  );

  const filteredLeads = useMemo(() => {
    if (leadFilter === "all") return leads;
    return leads.filter((l) => l.status === leadFilter);
  }, [leads, leadFilter]);

  const handleLogout = () => {
    startTransition(async () => {
      await adminLogoutAction();
      router.refresh();
    });
  };

  const handleDeleteAllSamples = () => {
    if (
      !confirm(
        `Delete all ${sampleCount} sample placeholder vehicles? This cannot be undone.`
      )
    ) {
      return;
    }
    setStatusMessage(null);
    startTransition(async () => {
      const res = await deleteAllSampleVehiclesAction();
      if (res.ok) {
        setVehicles((prev) => prev.filter((v) => !v.is_sample));
        setStatusMessage("All sample placeholder vehicles have been removed.");
      } else {
        setStatusMessage(res.error || "Could not remove sample vehicles.");
      }
    });
  };

  const handleToggleFeatured = (v: Vehicle) => {
    startTransition(async () => {
      const res = await quickUpdateVehicleAction(v.id, { is_featured: !v.is_featured });
      if (res.ok && res.data) {
        setVehicles((prev) => prev.map((item) => (item.id === v.id ? res.data! : item)));
      }
    });
  };

  const handleToggleSold = (v: Vehicle) => {
    const nextStatus: VehicleStatus = v.status === "sold" ? "available" : "sold";
    startTransition(async () => {
      const res = await quickUpdateVehicleAction(v.id, { status: nextStatus });
      if (res.ok && res.data) {
        setVehicles((prev) => prev.map((item) => (item.id === v.id ? res.data! : item)));
      }
    });
  };

  const handleStatusChange = (v: Vehicle, nextStatus: VehicleStatus) => {
    startTransition(async () => {
      const res = await quickUpdateVehicleAction(v.id, { status: nextStatus });
      if (res.ok && res.data) {
        setVehicles((prev) => prev.map((item) => (item.id === v.id ? res.data! : item)));
      }
    });
  };

  const handleDuplicate = (v: Vehicle) => {
    startTransition(async () => {
      const res = await duplicateVehicleAction(v.id);
      if (res.ok && res.data) {
        setVehicles((prev) => {
          const base = res.samplesCleared ? prev.filter((item) => !item.is_sample) : prev;
          return [res.data!, ...base];
        });
        setStatusMessage(
          res.samplesCleared
            ? `Duplicated "${v.name}" and automatically cleared sample showcase vehicles.`
            : `Duplicated "${v.name}".`
        );
      }
    });
  };

  const handleRestoreSamples = () => {
    setStatusMessage(null);
    startTransition(async () => {
      const res = await restoreSampleVehiclesAction();
      if (res.ok && res.data) {
        setVehicles(res.data);
        setStatusMessage("Restored all 4 default showcase vehicles.");
      } else {
        setStatusMessage(res.error || "Could not restore sample vehicles.");
      }
    });
  };

  const handleDeleteVehicle = (v: Vehicle) => {
    if (!confirm(`Permanently delete "${v.year} ${v.name}"?`)) return;
    startTransition(async () => {
      const res = await deleteVehicleAction(v.id);
      if (res.ok) {
        setVehicles((prev) => prev.filter((item) => item.id !== v.id));
        setStatusMessage(`Deleted "${v.year} ${v.name}".`);
      }
    });
  };

  const handleLeadStatus = (leadId: string, nextStatus: LeadStatus) => {
    startTransition(async () => {
      const res = await updateLeadStatusAction(leadId, nextStatus);
      if (res.ok) {
        setLeads((prev) =>
          prev.map((l) => (l.id === leadId ? { ...l, status: nextStatus } : l))
        );
      }
    });
  };

  const handleDeleteLead = (leadId: string) => {
    if (!confirm("Delete this customer lead?")) return;
    startTransition(async () => {
      const res = await deleteLeadAction(leadId);
      if (res.ok) {
        setLeads((prev) => prev.filter((l) => l.id !== leadId));
      }
    });
  };

  return (
    <div className="min-h-screen bg-[#0B1014] text-[#CBD5E1]">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-[#1E293B] bg-[#0B1014]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <BrandLogo
              logoUrl={settings.logo_url}
              dealershipName={settings.dealership_name}
              size="sm"
            />
            <div>
              <h1 className="text-sm font-extrabold tracking-wide text-white sm:text-base">
                {settings.dealership_name} — Owner Console
              </h1>
              <p className="text-[11px] text-slate-400">Signed in as {ownerEmail}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#111827] px-3 py-2 text-xs font-bold text-slate-200 transition hover:border-white/30 hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>View Storefront</span>
            </a>

            <button
              type="button"
              onClick={handleLogout}
              disabled={isPending}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#DC2626] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#EF4444] disabled:opacity-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Sample Vehicles Warning Banner */}
        {sampleCount > 0 && (
          <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-amber-500/40 bg-amber-950/35 p-4 sm:flex-row sm:items-center sm:px-5">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
              <div>
                <p className="text-sm font-bold text-amber-200">
                  Sample vehicles are placeholders. Replace them with real inventory before launch.
                </p>
                <p className="mt-0.5 text-xs text-amber-300/80">
                  {sampleCount} sample {sampleCount === 1 ? "vehicle is" : "vehicles are"}{" "}
                  currently active in your database.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleDeleteAllSamples}
              disabled={isPending}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 transition hover:bg-amber-400 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete all sample vehicles</span>
            </button>
          </div>
        )}

        {/* Quick Stats */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-white/10 bg-[#111827] p-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Total Vehicles
            </span>
            <div className="mt-1 text-2xl font-extrabold text-white">{vehicles.length}</div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#111827] p-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Featured
            </span>
            <div className="mt-1 text-2xl font-extrabold text-[#10B981]">
              {vehicles.filter((v) => v.is_featured).length}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#111827] p-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              New Leads
            </span>
            <div className="mt-1 text-2xl font-extrabold text-[#10B981]">{newLeadsCount}</div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#111827] p-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Testimonials
            </span>
            <div className="mt-1 text-2xl font-extrabold text-white">{testimonials.length}</div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-6 flex flex-wrap gap-2 border-b border-white/10 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab("inventory")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition ${
              activeTab === "inventory"
                ? "bg-[#059669] text-white"
                : "bg-[#121920] text-[#CBD5E1] hover:bg-[#18222C] hover:text-white"
            }`}
          >
            <Car className="h-4 w-4" />
            <span>Inventory ({vehicles.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("leads")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition ${
              activeTab === "leads"
                ? "bg-[#059669] text-white"
                : "bg-[#121920] text-[#CBD5E1] hover:bg-[#18222C] hover:text-white"
            }`}
          >
            <Inbox className="h-4 w-4" />
            <span>Leads ({leads.length})</span>
            {newLeadsCount > 0 && (
              <span className="rounded-full bg-[#10B981] px-2 py-0.5 text-[10px] font-extrabold text-slate-950">
                {newLeadsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("settings")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition ${
              activeTab === "settings"
                ? "bg-[#059669] text-white"
                : "bg-[#121920] text-[#CBD5E1] hover:bg-[#18222C] hover:text-white"
            }`}
          >
            <Settings className="h-4 w-4" />
            <span>Site Settings &amp; Testimonials</span>
          </button>
        </div>

        {statusMessage && (
          <div className="mb-5 flex items-center justify-between rounded-xl border border-white/15 bg-[#111827] px-4 py-3 text-xs font-semibold text-slate-200">
            <span>{statusMessage}</span>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="text-slate-400 hover:text-white"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* TAB 1: INVENTORY MANAGEMENT */}
        {activeTab === "inventory" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-extrabold text-white">Manage Vehicles</h2>
              <button
                type="button"
                onClick={() => {
                  setEditingVehicle(null);
                  setEditorOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-[#059669] px-4 py-2.5 text-sm font-bold text-white shadow-lg transition hover:bg-[#047857]"
              >
                <Plus className="h-4 w-4" />
                <span>Add Vehicle</span>
              </button>
            </div>

            {vehicles.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#111827] p-10 text-center">
                <p className="text-sm font-semibold text-slate-300">
                  No vehicles in inventory yet.
                </p>
                <div className="mt-4 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingVehicle(null);
                      setEditorOpen(true);
                    }}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#059669] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#047857]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Your First Vehicle</span>
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={handleRestoreSamples}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#1E293B] bg-[#0B1014] px-5 py-2.5 text-sm font-bold text-slate-200 hover:border-[#10B981]/50 hover:text-white disabled:opacity-50"
                  >
                    <Car className="h-4 w-4" />
                    <span>Restore Showcase Vehicles</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {vehicles.map((v) => (
                  <div
                    key={v.id}
                    className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#111827] p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="h-20 w-32 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#090D16]">
                        {v.images?.[0] ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={v.images[0]}
                            alt={v.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-slate-600">
                            <Car className="h-6 w-6" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded bg-white/10 px-1.5 py-0.5 text-[11px] font-bold text-slate-200">
                            {v.year}
                          </span>
                          <h3 className="truncate text-base font-extrabold text-white">
                            {v.name}
                          </h3>
                          {v.is_sample && (
                            <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-300">
                              Sample
                            </span>
                          )}
                          {v.is_featured && (
                            <span className="rounded bg-[#059669]/25 px-2 py-0.5 text-[10px] font-bold uppercase text-[#10B981]">
                              Featured
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-xs text-slate-400">
                          {v.specs_line || `${v.make} ${v.model}`}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold text-slate-200">
                          <span>Full: {formatCurrency(v.full_price)}</span>
                          <span className="text-[#10B981]">
                            Down: {formatCurrency(v.down_payment)}
                          </span>
                          {v.monthly_payment ? (
                            <span>Monthly: {formatCurrency(v.monthly_payment)}/mo</span>
                          ) : (
                            <span className="text-slate-500">Monthly: Hidden</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Quick Controls */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleToggleFeatured(v)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-2 text-xs font-bold transition ${
                          v.is_featured
                            ? "border-amber-400/50 bg-amber-500/15 text-amber-300"
                            : "border-white/15 bg-[#090D16] text-slate-400 hover:text-white"
                        }`}
                        title="Toggle Featured"
                      >
                        <Star
                          className={`h-3.5 w-3.5 ${v.is_featured ? "fill-amber-400" : ""}`}
                        />
                        <span>Featured</span>
                      </button>

                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleToggleSold(v)}
                        className={`rounded-lg border px-2.5 py-2 text-xs font-bold transition ${
                          v.status === "sold"
                            ? "border-[#EF4444]/60 bg-[#DC2626] text-white"
                            : "border-white/15 bg-[#090D16] text-slate-300 hover:text-white"
                        }`}
                      >
                        {v.status === "sold" ? "SOLD" : "Mark Sold"}
                      </button>

                      <select
                        value={v.status}
                        disabled={isPending}
                        onChange={(e) =>
                          handleStatusChange(v, e.target.value as VehicleStatus)
                        }
                        aria-label={`Status for ${v.name}`}
                        className="h-9 rounded-lg border border-white/15 bg-[#1B2434] px-2.5 text-xs font-semibold text-white focus:border-[#EF4444] focus:outline-none"
                      >
                        <option value="available">Available</option>
                        <option value="pending">Pending</option>
                        <option value="sold">Sold</option>
                      </select>

                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleDuplicate(v)}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#090D16] px-2.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/5"
                        title="Duplicate vehicle"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Duplicate</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingVehicle(v);
                          setEditorOpen(true);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#090D16] px-2.5 py-2 text-xs font-semibold text-white hover:border-[#EF4444]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleDeleteVehicle(v)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-950/30 px-2.5 py-2 text-xs font-semibold text-red-300 hover:bg-red-950/60"
                        title="Delete vehicle"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: LEADS MANAGER */}
        {activeTab === "leads" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-extrabold text-white">Customer Leads</h2>
              <div className="flex flex-wrap gap-1.5">
                {(["all", "new", "contacted", "sold"] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setLeadFilter(status)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold uppercase transition ${
                      leadFilter === status
                        ? "bg-[#DC2626] text-white"
                        : "bg-[#111827] text-slate-400 hover:text-white"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {filteredLeads.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#111827] p-10 text-center text-sm text-slate-400">
                No leads in this status yet.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredLeads.map((lead) => {
                  const displayName = lead.full_name || lead.name || "Customer";
                  const displayVehicle = lead.vehicle_title || lead.vehicle_name || null;
                  const waHref = buildWhatsAppUrl(
                    lead.phone,
                    `Hello ${displayName}, this is ${settings.dealership_name} following up on your ${displayVehicle ? `inquiry for the ${displayVehicle}` : "pre-approval request"}.`
                  );
                  const smsHref = buildSmsHref(lead.phone);

                  return (
                    <div
                      key={lead.id}
                      className="rounded-2xl border border-white/10 bg-[#111827] p-4 sm:p-5"
                    >
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-extrabold text-white">
                              {displayName}
                            </h3>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                                lead.status === "new"
                                  ? "bg-[#10B981]/20 text-[#10B981]"
                                  : lead.status === "contacted"
                                  ? "bg-amber-500/20 text-amber-300"
                                  : "bg-[#DC2626]/25 text-[#EF4444]"
                              }`}
                            >
                              {lead.status}
                            </span>
                            {lead.source && (
                              <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-300">
                                {lead.source.replace("_", " ")}
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-300">
                            <span>Phone: {lead.phone}</span>
                            <span>Email: {lead.email}</span>
                          </div>

                          {displayVehicle && (
                            <div className="text-xs font-bold text-[#EF4444]">
                              Vehicle: {displayVehicle}
                            </div>
                          )}

                          {lead.message && (
                            <p className="mt-2 rounded-lg border border-white/5 bg-[#090D16] p-3 text-xs leading-relaxed text-slate-300">
                              {lead.message}
                            </p>
                          )}

                          <div className="pt-1 text-[11px] text-slate-500">
                            Submitted {new Date(lead.created_at).toLocaleString()}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <select
                            value={lead.status}
                            disabled={isPending}
                            onChange={(e) =>
                              handleLeadStatus(lead.id, e.target.value as LeadStatus)
                            }
                            aria-label={`Lead status for ${lead.full_name}`}
                            className="h-9 rounded-lg border border-white/15 bg-[#1B2434] px-2.5 text-xs font-bold text-white focus:border-[#EF4444] focus:outline-none"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="sold">Sold</option>
                          </select>

                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#10B981] px-3 text-xs font-bold text-white hover:bg-[#059669]"
                          >
                            <WhatsAppIcon className="h-3.5 w-3.5" />
                            <span>WhatsApp</span>
                          </a>

                          <a
                            href={smsHref}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#059669] px-3 text-xs font-bold text-white hover:bg-[#047857]"
                          >
                            <Phone className="h-3.5 w-3.5" />
                            <span>Text Us</span>
                          </a>

                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleDeleteLead(lead.id)}
                            className="inline-flex h-9 items-center justify-center rounded-lg border border-red-500/30 bg-red-950/30 px-2.5 text-red-300 hover:bg-red-950/60"
                            title="Delete lead"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: SITE SETTINGS & TESTIMONIALS */}
        {activeTab === "settings" && (
          <SiteSettingsPanel
            settings={settings}
            testimonials={testimonials}
            onSettingsSaved={(next) => setSettings(next)}
            onTestimonialsChange={(next) => setTestimonials(next)}
          />
        )}
      </main>

      {isPending && (
        <div className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#111827] px-4 py-2 text-xs font-semibold text-white shadow-xl">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#EF4444]" />
          <span>Syncing...</span>
        </div>
      )}

      {editorOpen && (
        <VehicleEditorModal
          vehicle={editingVehicle}
          settings={settings}
          onClose={() => {
            setEditorOpen(false);
            setEditingVehicle(null);
          }}
          onSaved={(saved, samplesCleared) => {
            setVehicles((prev) => {
              const filtered = samplesCleared ? prev.filter((v) => !v.is_sample) : prev;
              const exists = filtered.some((v) => v.id === saved.id);
              return exists
                ? filtered.map((v) => (v.id === saved.id ? saved : v))
                : [saved, ...filtered];
            });
            setEditorOpen(false);
            setEditingVehicle(null);
            setStatusMessage(
              samplesCleared
                ? `Published "${saved.year} ${saved.name}" and automatically removed all sample showcase vehicles.`
                : `Saved "${saved.year} ${saved.name}".`
            );
          }}
        />
      )}
    </div>
  );
}

"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Loader2, Lock, ShieldCheck } from "lucide-react";
import { adminLoginAction } from "../actions";

interface AdminLoginFormProps {
  configMissing: boolean;
  ownerIdMissing: boolean;
  timedOut: boolean;
}

export function AdminLoginForm({
  configMissing,
  ownerIdMissing,
  timedOut,
}: AdminLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const res = await adminLoginAction(email, password);
      if (!res.ok) {
        setError(res.error || "Sign-in failed.");
        return;
      }
      router.refresh();
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0A0B0D] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#272B33] bg-[#121418] p-6 shadow-2xl sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#B91C1C]/50 bg-[#2A1215] text-[#DC2626]">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-4 text-xl font-extrabold tracking-wide text-[#F8FAFC]">
            CARLOS CLASSIC MOTORS
          </h1>
          <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#94A3B8]">
            Private Owner Console
          </p>
        </div>

        {(configMissing || ownerIdMissing) && (
          <div className="mt-6 rounded-xl border border-amber-500/40 bg-amber-950/40 p-4 text-xs leading-relaxed text-amber-200">
            <div className="flex items-center gap-2 font-bold text-amber-300">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>Environment Setup Required</span>
            </div>
            <p className="mt-1.5">
              {configMissing
                ? "Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local."
                : "Configure OWNER_USER_ID in .env.local with your Supabase owner user UUID."}
            </p>
          </div>
        )}

        {timedOut && (
          <div className="mt-6 rounded-xl border border-amber-500/40 bg-amber-950/30 p-3.5 text-xs text-amber-200">
            Your session expired due to inactivity. Please sign in again.
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="owner-email"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
            >
              Owner Email
            </label>
            <input
              id="owner-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={configMissing || ownerIdMissing || isPending}
              placeholder="owner@domain.com"
              className="h-11 w-full rounded-lg border border-[#272B33] bg-[#181B20] px-3.5 text-sm text-[#F8FAFC] placeholder-slate-500 focus:border-[#B91C1C] focus:outline-none focus:ring-1 focus:ring-[#B91C1C] disabled:opacity-50"
            />
          </div>

          <div>
            <label
              htmlFor="owner-password"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
            >
              Password
            </label>
            <input
              id="owner-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={configMissing || ownerIdMissing || isPending}
              placeholder="••••••••••••"
              className="h-11 w-full rounded-lg border border-[#272B33] bg-[#181B20] px-3.5 text-sm text-[#F8FAFC] placeholder-slate-500 focus:border-[#B91C1C] focus:outline-none focus:ring-1 focus:ring-[#B91C1C] disabled:opacity-50"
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
            disabled={configMissing || ownerIdMissing || isPending}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#B91C1C] px-5 text-sm font-bold text-white shadow-lg transition hover:bg-[#991B1B] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Verifying Owner Session...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4" />
                <span>Sign In to Owner Dashboard</span>
              </>
            )}
          </button>
        </form>

        <p className="mt-5 text-center text-[11px] text-slate-500">
          Authorized owner access only. Sessions automatically lock after inactivity.
        </p>
      </div>
    </div>
  );
}

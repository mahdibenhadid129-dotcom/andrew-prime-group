"use client";

import { Calendar, Car, DollarSign, RotateCcw, Search } from "lucide-react";

export interface SearchFilters {
  maxPrice: string;
  query: string;
  year: string;
}

interface SearchBarProps {
  filters: SearchFilters;
  onChange: (next: SearchFilters) => void;
  onSearchSubmit: () => void;
  onReset: () => void;
  hasActiveFilters: boolean;
  matchCount: number;
}

export function SearchBar({
  filters,
  onChange,
  onSearchSubmit,
  onReset,
  hasActiveFilters,
  matchCount,
}: SearchBarProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit();
  };

  return (
    <div className="relative z-20 mx-auto -mt-10 max-w-6xl px-4 sm:-mt-12 sm:px-6 lg:px-8">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-white/10 bg-[#111827]/95 p-4 shadow-[0_24px_60px_rgba(0,0,0,0.65)] backdrop-blur-md sm:p-5"
        aria-label="Vehicle Inventory Search"
      >
        {/* Exactly 3 inputs + 1 Search button — ZERO dropdowns */}
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3 lg:grid-cols-[1fr_1.15fr_0.85fr_auto] lg:items-end">
          {/* Input 1: MAX PRICE ($) */}
          <div className="min-w-0">
            <label
              htmlFor="search-max-price"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-300"
            >
              MAX PRICE ($)
            </label>
            <div className="relative">
              <DollarSign className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="search-max-price"
                type="number"
                inputMode="numeric"
                min={0}
                step={100}
                value={filters.maxPrice}
                onChange={(e) => onChange({ ...filters, maxPrice: e.target.value })}
                placeholder="Enter Max Price"
                className="h-12 w-full rounded-lg border border-white/15 bg-[#1B2434] pl-10 pr-3.5 text-sm text-white placeholder-slate-400 transition-colors focus:border-[#EF4444] focus:outline-none focus:ring-1 focus:ring-[#EF4444]"
              />
            </div>
          </div>

          {/* Input 2: CAR MAKE / MODEL */}
          <div className="min-w-0">
            <label
              htmlFor="search-make-model"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-300"
            >
              CAR MAKE / MODEL
            </label>
            <div className="relative">
              <Car className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="search-make-model"
                type="text"
                value={filters.query}
                onChange={(e) => onChange({ ...filters, query: e.target.value })}
                placeholder="Kia, Infiniti, Ford..."
                className="h-12 w-full rounded-lg border border-white/15 bg-[#1B2434] pl-10 pr-3.5 text-sm text-white placeholder-slate-400 transition-colors focus:border-[#EF4444] focus:outline-none focus:ring-1 focus:ring-[#EF4444]"
              />
            </div>
          </div>

          {/* Input 3: YEAR */}
          <div className="min-w-0">
            <label
              htmlFor="search-year"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-300"
            >
              YEAR
            </label>
            <div className="relative">
              <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="search-year"
                type="number"
                inputMode="numeric"
                min={1980}
                max={2035}
                value={filters.year}
                onChange={(e) => onChange({ ...filters, year: e.target.value })}
                placeholder="2021"
                className="h-12 w-full rounded-lg border border-white/15 bg-[#1B2434] pl-10 pr-3.5 text-sm text-white placeholder-slate-400 transition-colors focus:border-[#EF4444] focus:outline-none focus:ring-1 focus:ring-[#EF4444]"
              />
            </div>
          </div>

          {/* Solid Crimson-Red Search Button */}
          <button
            type="submit"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#DC2626] px-7 text-sm font-bold text-white shadow-lg shadow-red-950/50 transition-all hover:bg-[#EF4444] active:scale-[0.99] md:col-span-3 lg:col-span-1 lg:w-auto whitespace-nowrap"
          >
            <Search className="h-4 w-4 shrink-0" />
            <span>Search Cars</span>
          </button>
        </div>

        {/* Active filter bar */}
        {hasActiveFilters && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs text-slate-300">
            <span>
              Showing <strong className="text-white">{matchCount}</strong>{" "}
              {matchCount === 1 ? "matching vehicle" : "matching vehicles"}
            </span>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 font-semibold text-[#EF4444] transition-colors hover:text-red-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear Filters</span>
            </button>
          </div>
        )}
      </form>
    </div>
  );
}

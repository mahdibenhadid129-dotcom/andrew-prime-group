"use client";

import { useState, useEffect } from "react";
import { Menu, Phone, X } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { buildTelHref, buildWhatsAppUrl } from "@/lib/sanitize";
import { BrandLogo } from "./BrandLogo";
import { WhatsAppIcon } from "./WhatsAppIcon";

interface HeaderProps {
  settings: SiteSettings;
  hasTestimonials: boolean;
}

export function Header({ settings, hasTestimonials }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHash, setActiveHash] = useState("#home");

  const navLinks = [
    { label: "Home", href: "#home" },
    { label: "Inventory", href: "#inventory" },
    { label: "Special Deals", href: "#special-deals" },
    { label: "Financing", href: "#financing" },
    ...(hasTestimonials ? [{ label: "Testimonials", href: "#testimonials" }] : []),
    { label: "About Us", href: "#about" },
    { label: "Contact Us", href: "#contact" },
  ];

  useEffect(() => {
    const handleScroll = () => {
      const sectionIds = navLinks.map((l) => l.href.replace("#", ""));
      const scrollPos = window.scrollY + 140;
      let current = "#home";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          current = `#${id}`;
        }
      }
      setActiveHash(current);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [hasTestimonials]); // eslint-disable-line react-hooks/exhaustive-deps

  const whatsappHref = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Hello ${settings.dealership_name}, I'd like information about your available vehicles.`
  );
  const telHref = buildTelHref(settings.phone_tel);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#090D16]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Left: Brand Logo + Name + Tagline */}
        <a
          href="#home"
          onClick={() => setActiveHash("#home")}
          className="flex min-w-0 items-center gap-3 group"
        >
          <BrandLogo
            logoUrl={settings.logo_url}
            dealershipName={settings.dealership_name}
            size="md"
          />
          <div className="min-w-0 leading-tight">
            <span className="block truncate text-sm font-extrabold tracking-wider text-white sm:text-base">
              {settings.dealership_name}
            </span>
            <span className="block truncate text-[10px] font-medium uppercase tracking-[0.14em] text-slate-400">
              {settings.tagline}
            </span>
          </div>
        </a>

        {/* Center: Desktop Nav */}
        <nav className="hidden items-center gap-5 xl:flex" aria-label="Primary Navigation">
          {navLinks.map((link) => {
            const isActive = activeHash === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setActiveHash(link.href)}
                className={`relative py-1 text-xs font-semibold tracking-wide transition-colors ${
                  isActive ? "text-white" : "text-slate-300 hover:text-white"
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-[#EF4444]" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right: WhatsApp + Call Buttons */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-lg border border-white/15 bg-[#111827] px-3 py-1.5 text-left transition-colors hover:border-[#10B981]/60 hover:bg-[#162033]"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#10B981]/15 text-[#10B981]">
              <WhatsAppIcon className="h-4 w-4" />
            </span>
            <span className="leading-tight">
              <span className="block text-[10px] font-medium text-slate-400">WhatsApp:</span>
              <span className="block text-xs font-bold text-white whitespace-nowrap">
                {settings.phone_display}
              </span>
            </span>
          </a>

          <a
            href={telHref}
            className="flex items-center gap-2 rounded-lg bg-[#DC2626] px-3.5 py-2.5 text-xs font-bold text-white shadow-lg shadow-red-950/40 transition-colors hover:bg-[#EF4444] whitespace-nowrap"
          >
            <Phone className="h-3.5 w-3.5 shrink-0" />
            <span>Call: {settings.phone_display}</span>
          </a>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-[#111827] text-slate-200 transition-colors hover:border-white/30 hover:text-white xl:hidden"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Collapsible Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0B1120] px-4 pb-5 pt-3 xl:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
            {navLinks.map((link) => {
              const isActive = activeHash === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => {
                    setActiveHash(link.href);
                    setMobileOpen(false);
                  }}
                  className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? "bg-[#DC2626]/15 text-white border-l-2 border-[#EF4444]"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:hidden">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-lg border border-[#10B981]/40 bg-[#111827] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#162033]"
            >
              <WhatsAppIcon className="h-4 w-4 text-[#10B981]" />
              <span>WhatsApp: {settings.phone_display}</span>
            </a>
            <a
              href={telHref}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#DC2626] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#EF4444]"
            >
              <Phone className="h-4 w-4" />
              <span>Call: {settings.phone_display}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

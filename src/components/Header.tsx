"use client";

import { useState, useEffect } from "react";
import { Mail, Menu, X } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { buildWhatsAppUrl } from "@/lib/sanitize";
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
    { label: "About Carlos", href: "#about" },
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
    `Hello ${settings.dealership_name}, I'd like details on your restored classic and American muscle car inventory.`
  );
  const emailHref = `mailto:${settings.email || "carlosclassicmotors@gmail.com"}`;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#272B33] bg-[#0A0B0D]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Left: Circular Heritage Vector Logo + CARLOS CLASSIC MOTORS + Tagline */}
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
            <span className="block truncate text-sm font-extrabold tracking-wider text-[#F8FAFC] sm:text-base">
              {settings.dealership_name}
            </span>
            <span className="block truncate text-[10px] font-medium uppercase tracking-[0.14em] text-[#94A3B8]">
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
                  isActive ? "text-[#DC2626]" : "text-[#CBD5E1] hover:text-[#F8FAFC]"
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-[#B91C1C]" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right: Outlined WhatsApp Button + Solid Crimson Email Us Button */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-lg border border-[#272B33] bg-[#121418] px-3 py-1.5 text-left transition-colors hover:border-[#22C55E]/60 hover:bg-[#181B20]"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#16A34A]/15 text-[#22C55E]">
              <WhatsAppIcon className="h-4 w-4" />
            </span>
            <span className="leading-tight">
              <span className="block text-[10px] font-medium text-[#94A3B8]">WhatsApp:</span>
              <span className="block text-xs font-bold text-[#F8FAFC] whitespace-nowrap">
                {settings.phone_display}
              </span>
            </span>
          </a>

          <a
            href={emailHref}
            className="flex items-center gap-2 rounded-lg bg-[#B91C1C] px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-red-950/50 transition-colors hover:bg-[#991B1B] whitespace-nowrap"
          >
            <Mail className="h-3.5 w-3.5 shrink-0" />
            <span>Email Us</span>
          </a>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#272B33] bg-[#121418] text-[#CBD5E1] transition-colors hover:border-[#94A3B8] hover:text-white xl:hidden"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Collapsible Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#272B33] bg-[#0A0B0D] px-4 pb-5 pt-3 xl:hidden">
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
                      ? "bg-[#B91C1C]/15 text-[#F8FAFC] border-l-2 border-[#B91C1C]"
                      : "text-[#CBD5E1] hover:bg-white/5 hover:text-white"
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
              className="flex items-center justify-center gap-2 rounded-lg border border-[#272B33] bg-[#121418] px-4 py-3 text-sm font-bold text-white transition-colors hover:border-[#22C55E]/60 hover:bg-[#181B20]"
            >
              <WhatsAppIcon className="h-4 w-4 text-[#22C55E]" />
              <span>WhatsApp: {settings.phone_display}</span>
            </a>
            <a
              href={emailHref}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#B91C1C] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#991B1B]"
            >
              <Mail className="h-4 w-4" />
              <span>Email Us</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

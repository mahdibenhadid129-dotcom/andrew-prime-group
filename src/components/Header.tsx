"use client";

import { useState, useEffect } from "react";
import { Menu, MessageSquare, X } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { buildSmsHref, buildWhatsAppUrl } from "@/lib/sanitize";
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
  const smsHref = buildSmsHref(settings.phone_tel);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#1E293B] bg-[#0B1014]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Left: Custom Vector Logo + MICHEAL'S AUTO SALES + Tagline */}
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
            <span className="block truncate text-[10px] font-medium uppercase tracking-[0.14em] text-[#CBD5E1]/75">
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
                  isActive ? "text-[#10B981]" : "text-[#CBD5E1] hover:text-white"
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-[#10B981]" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right: Outlined WhatsApp Button + Solid Emerald Text Us Button */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-lg border border-[#10B981]/35 bg-[#121920] px-3 py-1.5 text-left transition-colors hover:border-[#10B981] hover:bg-[#162029]"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#10B981]/15 text-[#10B981]">
              <WhatsAppIcon className="h-4 w-4" />
            </span>
            <span className="leading-tight">
              <span className="block text-[10px] font-medium text-[#CBD5E1]/75">WhatsApp:</span>
              <span className="block text-xs font-bold text-white whitespace-nowrap">
                {settings.phone_display}
              </span>
            </span>
          </a>

          <a
            href={smsHref}
            className="flex items-center gap-2 rounded-lg bg-[#059669] px-3.5 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-950/50 transition-colors hover:bg-[#047857] whitespace-nowrap"
          >
            <MessageSquare className="h-3.5 w-3.5 shrink-0" />
            <span>Text Us: {settings.phone_display}</span>
          </a>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#1E293B] bg-[#121920] text-[#CBD5E1] transition-colors hover:border-[#10B981]/60 hover:text-white xl:hidden"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Collapsible Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#1E293B] bg-[#0B1014] px-4 pb-5 pt-3 xl:hidden">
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
                      ? "bg-[#059669]/15 text-[#10B981] border-l-2 border-[#10B981]"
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
              className="flex items-center justify-center gap-2 rounded-lg border border-[#10B981]/40 bg-[#121920] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#162029]"
            >
              <WhatsAppIcon className="h-4 w-4 text-[#10B981]" />
              <span>WhatsApp: {settings.phone_display}</span>
            </a>
            <a
              href={smsHref}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#059669] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#047857]"
            >
              <MessageSquare className="h-4 w-4" />
              <span>Text Us: {settings.phone_display}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

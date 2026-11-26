"use client";

import Image from "next/image";
import { useState } from "react";
import LanguageSwitcher from "./language-switcher";
import { LANG_PATH, type Dict, type Lang } from "@/lib/i18n";

export default function Navbar({
  siteName,
  tagline,
  lang,
  t,
}: {
  siteName: string;
  tagline: string;
  lang: Lang;
  t: Dict["nav"];
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const links = [
    { href: "#services", label: t.services },
    { href: "#job-seekers", label: t.findJob },
    { href: "#employers", label: t.hireStaff },
    { href: "#contact", label: t.contact },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 sm:h-20 gap-3">
          <a href={LANG_PATH[lang]} className="flex items-center gap-2 min-w-0">
            <Image
              src="/logo.png"
              alt={`${siteName} Logo`}
              width={48}
              height={48}
              className="w-10 h-10 sm:w-12 sm:h-12 shrink-0"
            />
            <div className="flex flex-col min-w-0">
              <span className="text-lg sm:text-xl font-bold text-navy leading-tight truncate">
                {siteName.toUpperCase()}
              </span>
              <span className="text-[10px] sm:text-xs text-orange font-medium leading-tight truncate">
                {tagline}
              </span>
            </div>
          </a>

          <div className="hidden md:flex items-center gap-6 lg:gap-8">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="text-sm font-medium text-gray-600 hover:text-navy transition-colors whitespace-nowrap"
              >
                {l.label}
              </a>
            ))}
            <LanguageSwitcher lang={lang} label={t.switchTo} />
          </div>

          {/* On phones the language switch stays visible next to the menu button. */}
          <div className="flex md:hidden items-center gap-1 shrink-0">
            <LanguageSwitcher lang={lang} label={t.switchTo} variant="compact" />
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 text-navy"
              aria-label={t.toggleMenu}
              aria-expanded={menuOpen}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {menuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-lg">
          <div className="px-4 py-3 space-y-3">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setMenuOpen(false)}
                className="block text-sm font-medium text-gray-600 hover:text-navy"
              >
                {l.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}

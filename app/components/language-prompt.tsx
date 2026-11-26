"use client";

import { useEffect, useState } from "react";
import { LANG_COOKIE } from "@/lib/i18n";
import type { Dict } from "@/lib/i18n";
import { rememberLanguage, useSwitchLanguage } from "./language-switcher";

/**
 * First-visit invitation, written in both languages, offering the Somali site.
 * Shown once: any choice (or closing it) is remembered.
 */
export default function LanguagePrompt({ t }: { t: Dict["welcome"] }) {
  const [show, setShow] = useState(false);
  const { switchTo } = useSwitchLanguage();

  useEffect(() => {
    if (document.cookie.split("; ").some((c) => c.startsWith(`${LANG_COOKIE}=`))) return;
    const id = setTimeout(() => setShow(true), 1200);
    return () => clearTimeout(id);
  }, []);

  if (!show) return null;

  const dismiss = () => {
    rememberLanguage("en");
    setShow(false);
  };

  return (
    <div
      role="dialog"
      aria-labelledby="lang-prompt-title"
      className="fixed z-[70] bottom-16 left-4 right-4 sm:left-auto sm:right-6 sm:w-[360px] animate-[slide-up_.45s_cubic-bezier(.2,.9,.3,1.2)]"
    >
      <div className="relative overflow-hidden rounded-2xl bg-white shadow-2xl shadow-navy/20 ring-1 ring-[var(--gray-100)]">
        <div className="h-1 bg-gradient-to-r from-[#4189dd] via-white to-orange" />
        <button
          onClick={dismiss}
          aria-label={t.close}
          className="absolute top-3 right-3 p-1 rounded-full text-[var(--gray-400)] hover:text-navy hover:bg-[var(--gray-100)]"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <div className="p-5 flex gap-4">
          <SomaliFlag className="w-11 h-11 shrink-0 rounded-xl shadow-sm" />
          <div>
            <h3 id="lang-prompt-title" lang="so" className="font-bold text-navy pr-6">
              {t.title}
            </h3>
            <p className="mt-1 text-sm text-[var(--gray-500)] leading-relaxed">{t.body}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                lang="so"
                onClick={() => {
                  setShow(false);
                  switchTo("so");
                }}
                className="px-4 py-2 rounded-xl bg-orange hover:bg-orange-dark text-white text-sm font-semibold shadow-lg shadow-orange/25 transition-colors"
              >
                {t.yes}
              </button>
              <button
                lang="en"
                onClick={dismiss}
                className="px-4 py-2 rounded-xl text-sm font-medium text-[var(--gray-600)] hover:bg-[var(--gray-100)] transition-colors"
              >
                {t.no}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SomaliFlag({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 30 30" className={className} aria-hidden>
      <rect width="30" height="30" rx="6" fill="#4189dd" />
      <path
        fill="#fff"
        d="M15 7.5l1.76 5.42h5.7l-4.61 3.35 1.76 5.42L15 18.34l-4.61 3.35 1.76-5.42-4.61-3.35h5.7z"
      />
    </svg>
  );
}

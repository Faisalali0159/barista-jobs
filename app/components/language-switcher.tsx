"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { LANG_COOKIE, LANG_META, LANG_PATH, LANGS, type Lang } from "@/lib/i18n";

export function rememberLanguage(lang: Lang) {
  document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
}

/** Switch language while keeping the visitor on the same section of the page. */
export function useSwitchLanguage() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const switchTo = (lang: Lang) => {
    rememberLanguage(lang);
    startTransition(() => {
      router.push(LANG_PATH[lang] + window.location.hash, { scroll: false });
    });
  };
  return { switchTo, pending };
}

export default function LanguageSwitcher({
  lang,
  label,
  variant = "light",
}: {
  lang: Lang;
  label: string;
  variant?: "light" | "compact";
}) {
  const { switchTo, pending } = useSwitchLanguage();
  const activeIndex = LANGS.indexOf(lang);

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`relative inline-flex items-center rounded-full bg-[var(--gray-100)] p-1 ring-1 ring-inset ring-[var(--gray-200)] ${
        pending ? "opacity-70" : ""
      } ${variant === "compact" ? "scale-95" : ""}`}
    >
      <svg aria-hidden className={`w-4 h-4 mx-1.5 text-[var(--gray-500)] ${variant === "compact" ? "hidden" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="9" strokeWidth={1.6} />
        <path strokeWidth={1.6} d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9s1.3-6.3 3.8-9z" />
      </svg>
      <div className="relative grid grid-cols-2">
        <span
          aria-hidden
          className="absolute inset-y-0 left-0 w-1/2 rounded-full bg-navy shadow-md shadow-navy/20 transition-transform duration-300 ease-[cubic-bezier(.4,1.4,.6,1)]"
          style={{ transform: `translateX(${activeIndex * 100}%)` }}
        />
        {LANGS.map((l) => {
          const active = l === lang;
          return (
            <button
              key={l}
              type="button"
              role="radio"
              aria-checked={active}
              lang={LANG_META[l].htmlLang}
              title={LANG_META[l].native}
              disabled={pending}
              onClick={() => !active && switchTo(l)}
              className={`relative z-10 w-10 py-1 text-xs font-bold tracking-wide rounded-full transition-colors duration-300 ${
                active ? "text-white" : "text-[var(--gray-500)] hover:text-navy"
              }`}
            >
              {LANG_META[l].short}
            </button>
          );
        })}
      </div>
    </div>
  );
}

"use client";

import { useEffect } from "react";

/** Keeps <html lang> in step with the page language (screen readers, translation tools, spellcheck). */
export default function HtmlLang({ lang }: { lang: string }) {
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return null;
}

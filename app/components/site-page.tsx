import type { Metadata } from "next";
import Navbar from "./navbar";
import Hero from "./hero";
import Services from "./services";
import JobSeekerForm from "./job-seeker-form";
import EmployerForm from "./employer-form";
import Contact from "./contact";
import Footer from "./footer";
import LanguagePrompt from "./language-prompt";
import HtmlLang from "./html-lang";
import { getSiteContent } from "@/lib/content";
import { localizeContent } from "@/lib/content-types";
import { getDictionary, LANG_META, LANG_PATH, type Lang } from "@/lib/i18n";

export async function siteMetadata(lang: Lang): Promise<Metadata> {
  const content = localizeContent(await getSiteContent(), lang);
  const title = `${content.siteName} - ${content.tagline}`;
  return {
    title,
    description: content.hero.subtitle,
    alternates: {
      canonical: LANG_PATH[lang],
      languages: { en: LANG_PATH.en, so: LANG_PATH.so, "x-default": LANG_PATH.en },
    },
    openGraph: {
      title,
      description: content.hero.subtitle,
      locale: LANG_META[lang].ogLocale,
      alternateLocale: lang === "en" ? LANG_META.so.ogLocale : LANG_META.en.ogLocale,
    },
  };
}

export default async function SitePage({ lang }: { lang: Lang }) {
  const content = localizeContent(await getSiteContent(), lang);
  const t = getDictionary(lang);

  return (
    <div lang={LANG_META[lang].htmlLang} className="min-h-screen animate-[fade-in_.35s_ease-out]">
      <HtmlLang lang={LANG_META[lang].htmlLang} />
      {content.announcement.enabled && content.announcement.text && (
        <div className="fixed bottom-0 left-0 right-0 z-[60] bg-orange text-navy-dark text-center text-sm font-medium px-4 py-2">
          {content.announcement.text}
        </div>
      )}
      <Navbar siteName={content.siteName} tagline={content.tagline} lang={lang} t={t.nav} />
      <Hero content={content} t={t.hero} />
      <Services content={content} />
      <JobSeekerForm content={content} lang={lang} />
      <EmployerForm content={content} lang={lang} />
      <Contact content={content} greeting={t.contact.whatsappGreeting} />
      <Footer content={content} t={t} />
      {lang === "en" && <LanguagePrompt t={t.welcome} />}
    </div>
  );
}

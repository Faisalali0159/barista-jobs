// Client-safe: types, defaults and sanitiser for the editable site content.

export const ICON_KEYS = [
  "team",
  "book",
  "smile",
  "chart",
  "menu",
  "building",
  "coffee",
  "star",
] as const;
export type IconKey = (typeof ICON_KEYS)[number];

export interface ServiceItem {
  id: string;
  icon: IconKey;
  title: string;
  description: string;
  visible: boolean;
}

export interface ContactCard {
  id: string;
  title: string;
  description: string;
  /** Text shown on the button, e.g. "+252 61 8270011" */
  phoneLabel: string;
  /** Digits only, used for wa.me link, e.g. "252618270011" */
  whatsapp: string;
  style: "green" | "navy";
}

/** Translated text for one language. Empty strings fall back to English. */
export interface ContentTranslation {
  tagline: string;
  announcement: string;
  hero: {
    badge: string;
    titleLead: string;
    titleHighlight: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    /** Same order as hero.stats */
    statLabels: string[];
  };
  servicesSection: { eyebrow: string; title: string; subtitle: string };
  /** Keyed by service id */
  services: Record<string, { title: string; description: string }>;
  contactSection: { eyebrow: string; title: string; subtitle: string };
  /** Keyed by contact id */
  contacts: Record<string, { title: string; description: string }>;
  footer: { about: string; copyright: string };
  /** Form dropdown labels, keyed by the English option (the stored value stays English). */
  options: Record<string, string>;
}

export interface SiteContent {
  siteName: string;
  tagline: string;
  announcement: { enabled: boolean; text: string };
  hero: {
    badge: string;
    titleLead: string;
    titleHighlight: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    stats: { value: string; label: string }[];
  };
  servicesSection: { eyebrow: string; title: string; subtitle: string };
  services: ServiceItem[];
  contactSection: { eyebrow: string; title: string; subtitle: string };
  contacts: ContactCard[];
  footer: { about: string; copyright: string };
  forms: {
    jobSeekersOpen: boolean;
    employersOpen: boolean;
    positions: string[];
    experienceLevels: string[];
    staffTypes: string[];
    experienceRequired: string[];
  };
  translations: { so: ContentTranslation };
}

export const defaultSomali: ContentTranslation = {
  tagline: "Barista Wanaagsan, Ganacsi ka Wanaagsan",
  announcement: "",
  hero: {
    badge: "Hadda waxaan shaqaalaynaynaa guud ahaan Soomaaliya",
    titleLead: "Ku soo dhawoow",
    titleHighlight: "Barista Job's",
    subtitle:
      "Waxaan bixinnaa baristayaal xirfad leh, tababar, iyo adeegyo xirfadeed oo loogu talagalay maqaayadaha kafeega, makhaayadaha, hoteellada iyo ganacsiyada kale.",
    primaryCta: "Shaqo ma Raadinaysaa?",
    secondaryCta: "Shaqaale ma u Baahan Tahay?",
    statLabels: ["Barista la Shaqo-geliyay", "Ganacsi La-shaqeeye ah", "Adeegyo Takhasus"],
  },
  servicesSection: {
    eyebrow: "Waxa aan Bixinno",
    title: "Adeegyadayada",
    subtitle:
      "Laga bilaabo shaqaalaynta ilaa furitaanka maqaaxi kafee oo dhammaystiran, waxaan ku siinnaa wax kasta oo aad u baahan tahay si ganacsigaaga kafeegu u guulaysto.",
  },
  services: {
    "svc-supply": {
      title: "Bixinta Baristayaal Xirfadlayaal ah",
      description:
        "Waxaan kuu soo diraynaa baristayaal xirfad iyo waayo-aragnimo leh oo diyaar u ah inay ganacsigaaga ka shaqeeyaan laga bilaabo maalinta koowaad.",
    },
    "svc-training": {
      title: "Tababarka Aasaasiga ah ee Barista",
      description:
        "Barnaamijyo tababar oo dhammaystiran oo loogu talagalay dadka doonaya inay bartaan xirfadaha barista ee heerka sare.",
    },
    "svc-customer": {
      title: "Tababarka Adeegga Macmiilka",
      description:
        "Ka caawi shaqaalahaaga inay horumariyaan adeegga macmiilka oo ay martida u abuuraan khibrad aan la illoobi karin.",
    },
    "svc-consult": {
      title: "La-talinta Maqaaxida Kafeega",
      description:
        "La-talin khabiir ah oo ku saabsan horumarinta hawlgallada, maamulka iyo kobaca maqaaxidaada kafeega.",
    },
    "svc-menu": {
      title: "Diyaarinta Menu-ga iyo Cabbitaannada",
      description:
        "Naqshadee menu-ga kafeegaaga, samee cabbitaanno gaar ah, oo baro farsamooyinka diyaarinta cabbitaannada.",
    },
    "svc-setup": {
      title: "Furitaanka Maqaaxi Kafee",
      description:
        "Qorshayn iyo diyaarin dhammaystiran oo loogu talagalay furitaanka maqaaxidaada kafeega cusub, laga bilaabo fikradda ilaa maalinta furitaanka.",
    },
  },
  contactSection: {
    eyebrow: "La Xiriir",
    title: "Nala Soo Xiriir",
    subtitle:
      "Nagala soo xiriir WhatsApp ama na soo wac. Waxaan diyaar u nahay inaan caawinno shaqo doonka iyo ganacsiyada labadaba.",
  },
  contacts: {
    "contact-seekers": {
      title: "Shaqo Doonka",
      description: "Shaqo barista ma raadinaysaa? Nagala soo xiriir WhatsApp",
    },
    "contact-business": {
      title: "Ganacsiyada",
      description: "Shaqaale ma u baahan tahay ganacsigaaga? Na soo wac ama WhatsApp noogu soo qor",
    },
  },
  footer: {
    about: "Waxaan isku xirnaa baristayaasha xirfadda leh iyo ganacsiyada kafeega ugu wanaagsan guud ahaan Soomaaliya.",
    copyright: "2026 Barista Job's. Xuquuqda oo dhan way xifdisan tahay.",
  },
  options: {
    Barista: "Barista",
    "Senior Barista": "Barista Sare",
    "Head Barista": "Madaxa Baristayaasha",
    "Barista Trainer": "Tababaraha Barista",
    "Coffee Shop Manager": "Maamulaha Maqaaxida Kafeega",
    Other: "Kale",
    "Multiple Roles": "Jagooyin Kala Duwan",
    "No experience": "Khibrad ma lihi",
    "Less than 1 year": "Ka yar 1 sano",
    "1-2 years": "1-2 sano",
    "3-5 years": "3-5 sano",
    "5+ years": "5+ sano",
    "No experience needed": "Khibrad looma baahna",
    "1+ year": "1+ sano",
    "2+ years": "2+ sano",
    "3+ years": "3+ sano",
  },
};

export const defaultContent: SiteContent = {
  siteName: "Barista Job's",
  tagline: "Great Barista, Better Business",
  announcement: { enabled: false, text: "" },
  hero: {
    badge: "Now hiring across Somalia",
    titleLead: "Welcome to",
    titleHighlight: "Barista Job's",
    subtitle:
      "We provide skilled Baristas, training, and professional services for Coffee Shops, Restaurants, Hotels, and other businesses.",
    primaryCta: "Looking for a Job?",
    secondaryCta: "Need Staff?",
    stats: [
      { value: "500+", label: "Baristas Placed" },
      { value: "100+", label: "Partner Businesses" },
      { value: "6", label: "Expert Services" },
    ],
  },
  servicesSection: {
    eyebrow: "What We Offer",
    title: "Our Services",
    subtitle:
      "From staffing to full coffee shop setup, we provide everything you need for a successful coffee business.",
  },
  services: [
    {
      id: "svc-supply",
      icon: "team",
      title: "Professional Barista Supply",
      description:
        "We provide skilled and experienced Baristas ready to work in your business from day one.",
      visible: true,
    },
    {
      id: "svc-training",
      icon: "book",
      title: "Basic Barista Training",
      description:
        "Comprehensive training programs for people who want to learn professional barista skills.",
      visible: true,
    },
    {
      id: "svc-customer",
      icon: "smile",
      title: "Customer Service Training",
      description:
        "Help your staff improve customer service and create memorable experiences for guests.",
      visible: true,
    },
    {
      id: "svc-consult",
      icon: "chart",
      title: "Coffee Shop Consultation",
      description:
        "Expert consulting on improving operations, management, and growth of your Coffee Shop.",
      visible: true,
    },
    {
      id: "svc-menu",
      icon: "menu",
      title: "Menu & Recipe Development",
      description:
        "Design your Coffee Menu, develop unique recipes, and master drink preparation techniques.",
      visible: true,
    },
    {
      id: "svc-setup",
      icon: "building",
      title: "Coffee Shop Setup",
      description:
        "Full planning and setup services for launching your new Coffee Shop from concept to opening day.",
      visible: true,
    },
  ],
  contactSection: {
    eyebrow: "Get In Touch",
    title: "Contact Us",
    subtitle:
      "Reach out to us via WhatsApp or call. We're here to help both job seekers and businesses.",
  },
  contacts: [
    {
      id: "contact-seekers",
      title: "Job Seekers",
      description: "Looking for barista work? Reach us on WhatsApp",
      phoneLabel: "+252 61 8270011",
      whatsapp: "252618270011",
      style: "green",
    },
    {
      id: "contact-business",
      title: "Businesses",
      description: "Need staff for your business? Call or WhatsApp us",
      phoneLabel: "+252 61 6983751",
      whatsapp: "252616983751",
      style: "navy",
    },
  ],
  footer: {
    about:
      "Connecting skilled baristas with the best coffee businesses across Somalia.",
    copyright: "2026 Barista Job's. All rights reserved.",
  },
  forms: {
    jobSeekersOpen: true,
    employersOpen: true,
    positions: [
      "Barista",
      "Senior Barista",
      "Head Barista",
      "Barista Trainer",
      "Coffee Shop Manager",
      "Other",
    ],
    experienceLevels: [
      "No experience",
      "Less than 1 year",
      "1-2 years",
      "3-5 years",
      "5+ years",
    ],
    staffTypes: [
      "Barista",
      "Senior Barista",
      "Head Barista",
      "Barista Trainer",
      "Coffee Shop Manager",
      "Multiple Roles",
    ],
    experienceRequired: [
      "No experience needed",
      "1+ year",
      "2+ years",
      "3+ years",
      "5+ years",
    ],
  },
  translations: { so: defaultSomali },
};

const str = (v: unknown, fallback: string, max = 2000): string =>
  typeof v === "string" ? v.trim().slice(0, max) : fallback;

const bool = (v: unknown, fallback: boolean): boolean =>
  typeof v === "boolean" ? v : fallback;

const strList = (v: unknown, fallback: string[]): string[] => {
  if (!Array.isArray(v)) return fallback;
  const out = v
    .filter((x): x is string => typeof x === "string")
    .map((x) => x.trim().slice(0, 120))
    .filter(Boolean);
  return Array.from(new Set(out)).slice(0, 50);
};

const obj = (v: unknown): Record<string, unknown> =>
  v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};

const genId = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 10)}`;

const textPairs = (
  v: unknown,
  fallback: Record<string, { title: string; description: string }>
): Record<string, { title: string; description: string }> => {
  if (!v || typeof v !== "object" || Array.isArray(v)) return fallback;
  const out: Record<string, { title: string; description: string }> = {};
  for (const [k, raw] of Object.entries(v as Record<string, unknown>).slice(0, 40)) {
    const x = obj(raw);
    out[k.slice(0, 60)] = { title: str(x.title, "", 120), description: str(x.description, "", 500) };
  }
  return out;
};

function sanitizeTranslation(input: unknown, d: ContentTranslation): ContentTranslation {
  const i = obj(input);
  const hero = obj(i.hero);
  const ss = obj(i.servicesSection);
  const cs = obj(i.contactSection);
  const footer = obj(i.footer);
  const options: Record<string, string> = {};
  const rawOptions = i.options && typeof i.options === "object" && !Array.isArray(i.options) ? obj(i.options) : d.options;
  for (const [k, v] of Object.entries(rawOptions).slice(0, 200)) {
    const label = str(v, "", 120);
    if (label) options[k.slice(0, 120)] = label;
  }
  return {
    tagline: str(i.tagline, d.tagline, 120),
    announcement: str(i.announcement, d.announcement, 300),
    hero: {
      badge: str(hero.badge, d.hero.badge, 120),
      titleLead: str(hero.titleLead, d.hero.titleLead, 80),
      titleHighlight: str(hero.titleHighlight, d.hero.titleHighlight, 80),
      subtitle: str(hero.subtitle, d.hero.subtitle, 500),
      primaryCta: str(hero.primaryCta, d.hero.primaryCta, 60),
      secondaryCta: str(hero.secondaryCta, d.hero.secondaryCta, 60),
      statLabels: Array.isArray(hero.statLabels)
        ? hero.statLabels.slice(0, 4).map((x) => str(x, "", 60))
        : d.hero.statLabels,
    },
    servicesSection: {
      eyebrow: str(ss.eyebrow, d.servicesSection.eyebrow, 80),
      title: str(ss.title, d.servicesSection.title, 120),
      subtitle: str(ss.subtitle, d.servicesSection.subtitle, 500),
    },
    services: textPairs(i.services, d.services),
    contactSection: {
      eyebrow: str(cs.eyebrow, d.contactSection.eyebrow, 80),
      title: str(cs.title, d.contactSection.title, 120),
      subtitle: str(cs.subtitle, d.contactSection.subtitle, 500),
    },
    contacts: textPairs(i.contacts, d.contacts),
    footer: {
      about: str(footer.about, d.footer.about, 500),
      copyright: str(footer.copyright, d.footer.copyright, 200),
    },
    options,
  };
}

/** Validates untrusted input and merges it over the defaults. Never throws. */
export function sanitizeContent(input: unknown): SiteContent {
  const d = defaultContent;
  const i = obj(input);
  const hero = obj(i.hero);
  const ss = obj(i.servicesSection);
  const cs = obj(i.contactSection);
  const footer = obj(i.footer);
  const forms = obj(i.forms);
  const ann = obj(i.announcement);

  const services: ServiceItem[] = Array.isArray(i.services)
    ? i.services.slice(0, 30).map((raw) => {
        const s = obj(raw);
        const icon = ICON_KEYS.includes(s.icon as IconKey) ? (s.icon as IconKey) : "star";
        return {
          id: str(s.id, "", 60) || genId("svc"),
          icon,
          title: str(s.title, "", 120),
          description: str(s.description, "", 500),
          visible: bool(s.visible, true),
        };
      })
    : d.services;

  const contacts: ContactCard[] = Array.isArray(i.contacts)
    ? i.contacts.slice(0, 6).map((raw) => {
        const c = obj(raw);
        return {
          id: str(c.id, "", 60) || genId("contact"),
          title: str(c.title, "", 80),
          description: str(c.description, "", 300),
          phoneLabel: str(c.phoneLabel, "", 40),
          whatsapp: str(c.whatsapp, "", 30).replace(/\D/g, ""),
          style: c.style === "navy" ? "navy" : "green",
        };
      })
    : d.contacts;

  const stats = Array.isArray(hero.stats)
    ? hero.stats.slice(0, 4).map((raw) => {
        const s = obj(raw);
        return { value: str(s.value, "", 20), label: str(s.label, "", 60) };
      })
    : d.hero.stats;

  return {
    siteName: str(i.siteName, d.siteName, 80) || d.siteName,
    tagline: str(i.tagline, d.tagline, 120),
    announcement: {
      enabled: bool(ann.enabled, false),
      text: str(ann.text, "", 300),
    },
    hero: {
      badge: str(hero.badge, d.hero.badge, 120),
      titleLead: str(hero.titleLead, d.hero.titleLead, 80),
      titleHighlight: str(hero.titleHighlight, d.hero.titleHighlight, 80),
      subtitle: str(hero.subtitle, d.hero.subtitle, 500),
      primaryCta: str(hero.primaryCta, d.hero.primaryCta, 60),
      secondaryCta: str(hero.secondaryCta, d.hero.secondaryCta, 60),
      stats,
    },
    servicesSection: {
      eyebrow: str(ss.eyebrow, d.servicesSection.eyebrow, 80),
      title: str(ss.title, d.servicesSection.title, 120),
      subtitle: str(ss.subtitle, d.servicesSection.subtitle, 500),
    },
    services,
    contactSection: {
      eyebrow: str(cs.eyebrow, d.contactSection.eyebrow, 80),
      title: str(cs.title, d.contactSection.title, 120),
      subtitle: str(cs.subtitle, d.contactSection.subtitle, 500),
    },
    contacts,
    footer: {
      about: str(footer.about, d.footer.about, 500),
      copyright: str(footer.copyright, d.footer.copyright, 200),
    },
    forms: {
      jobSeekersOpen: bool(forms.jobSeekersOpen, true),
      employersOpen: bool(forms.employersOpen, true),
      positions: strList(forms.positions, d.forms.positions),
      experienceLevels: strList(forms.experienceLevels, d.forms.experienceLevels),
      staffTypes: strList(forms.staffTypes, d.forms.staffTypes),
      experienceRequired: strList(forms.experienceRequired, d.forms.experienceRequired),
    },
    translations: {
      so: sanitizeTranslation(obj(i.translations).so, defaultSomali),
    },
  };
}

/** A form option: `value` is what gets submitted (always English), `label` is shown. */
export interface Option {
  value: string;
  label: string;
}

export interface LocalizedContent extends SiteContent {
  /** Form dropdowns with display labels in the visitor's language. */
  formOptions: {
    positions: Option[];
    experienceLevels: Option[];
    staffTypes: Option[];
    experienceRequired: Option[];
    /** Visible services, as checkboxes on the business form. */
    services: Option[];
  };
}

const pick = (translated: string | undefined, original: string) =>
  translated && translated.trim() ? translated : original;

/**
 * Returns the content in the requested language. Any text without a
 * translation falls back to English, so the page is never left blank.
 */
export function localizeContent(content: SiteContent, lang: "en" | "so"): LocalizedContent {
  const t = lang === "so" ? content.translations.so : null;
  const opt = (v: string): Option => ({ value: v, label: t ? pick(t.options[v], v) : v });

  const c: SiteContent = t
    ? {
        ...content,
        tagline: pick(t.tagline, content.tagline),
        announcement: { ...content.announcement, text: pick(t.announcement, content.announcement.text) },
        hero: {
          ...content.hero,
          badge: pick(t.hero.badge, content.hero.badge),
          titleLead: pick(t.hero.titleLead, content.hero.titleLead),
          titleHighlight: pick(t.hero.titleHighlight, content.hero.titleHighlight),
          subtitle: pick(t.hero.subtitle, content.hero.subtitle),
          primaryCta: pick(t.hero.primaryCta, content.hero.primaryCta),
          secondaryCta: pick(t.hero.secondaryCta, content.hero.secondaryCta),
          stats: content.hero.stats.map((s, i) => ({ ...s, label: pick(t.hero.statLabels[i], s.label) })),
        },
        servicesSection: {
          eyebrow: pick(t.servicesSection.eyebrow, content.servicesSection.eyebrow),
          title: pick(t.servicesSection.title, content.servicesSection.title),
          subtitle: pick(t.servicesSection.subtitle, content.servicesSection.subtitle),
        },
        services: content.services.map((s) => ({
          ...s,
          title: pick(t.services[s.id]?.title, s.title),
          description: pick(t.services[s.id]?.description, s.description),
        })),
        contactSection: {
          eyebrow: pick(t.contactSection.eyebrow, content.contactSection.eyebrow),
          title: pick(t.contactSection.title, content.contactSection.title),
          subtitle: pick(t.contactSection.subtitle, content.contactSection.subtitle),
        },
        contacts: content.contacts.map((ct) => ({
          ...ct,
          title: pick(t.contacts[ct.id]?.title, ct.title),
          description: pick(t.contacts[ct.id]?.description, ct.description),
        })),
        footer: {
          about: pick(t.footer.about, content.footer.about),
          copyright: pick(t.footer.copyright, content.footer.copyright),
        },
      }
    : content;

  // Service checkboxes submit the English title so records stay consistent for the team.
  const services = content.services
    .filter((s) => s.visible && s.title)
    .map((s) => ({ value: s.title, label: t ? pick(t.services[s.id]?.title, s.title) : s.title }));

  return {
    ...c,
    formOptions: {
      positions: content.forms.positions.map(opt),
      experienceLevels: content.forms.experienceLevels.map(opt),
      staffTypes: content.forms.staffTypes.map(opt),
      experienceRequired: content.forms.experienceRequired.map(opt),
      services,
    },
  };
}

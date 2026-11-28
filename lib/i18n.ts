// Client-safe: languages and the fixed interface text of the public site.
// Editable site content (hero, services, contacts…) is translated in
// SiteContent.translations and merged by `localizeContent` in content-types.ts.

export const LANGS = ["en", "so"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "en";

/** Cookie that remembers the visitor's choice (read by proxy.ts). */
export const LANG_COOKIE = "bj_lang";

export const LANG_PATH: Record<Lang, string> = { en: "/", so: "/so" };

export const LANG_META: Record<Lang, { short: string; native: string; htmlLang: string; ogLocale: string }> = {
  en: { short: "EN", native: "English", htmlLang: "en", ogLocale: "en_US" },
  so: { short: "SO", native: "Af-Soomaali", htmlLang: "so", ogLocale: "so_SO" },
};

export const isLang = (v: unknown): v is Lang => typeof v === "string" && (LANGS as readonly string[]).includes(v);

const en = {
  nav: {
    services: "Services",
    findJob: "Find a Job",
    hireStaff: "Hire Staff",
    contact: "Contact",
    toggleMenu: "Toggle menu",
    language: "Language",
    switchTo: "Switch language",
  },
  hero: {
    pillsLead: "Skilled baristas for",
    pills: ["Coffee Shops", "Restaurants", "Hotels", "Events"],
    and: "and",
    pillsTail: "ready from day one.",
    scroll: "Scroll",
  },
  welcome: {
    title: "Af-Soomaali ma ku akhrin lahayd?",
    body: "This website is also available in Somali. Ku akhri bogga oo dhan Af-Soomaali.",
    yes: "Haa, Af-Soomaali",
    no: "Continue in English",
    close: "Close",
  },
  common: {
    selectPlaceholder: "Select…",
    submitting: "Submitting...",
    genericError: "Something went wrong. Please try again.",
    required: "Required",
  },
  jobSeeker: {
    eyebrow: "For Job Seekers",
    title: "Looking for a Job?",
    intro:
      "Join our network of professional baristas. Fill out the form and we'll connect you with the best coffee businesses in your city.",
    bullets: [
      "Get matched with top coffee shops, restaurants, and hotels",
      "Free registration — no fees for job seekers",
      "Support and training opportunities available",
    ],
    closedTitle: "Applications are closed",
    closedBody: "We are not accepting new applications right now. Please check back soon or contact us on WhatsApp.",
    successTitle: "Application Submitted!",
    successBody: "We'll review your application and get back to you soon.",
    again: "Submit another application",
    formTitle: "Application Form",
    fullName: "Full Name",
    fullNamePh: "Enter your full name",
    phone: "Phone Number",
    city: "City",
    cityPh: "e.g. Mogadishu, Hargeisa",
    position: "Position Applying For",
    positionPh: "Select a position",
    experience: "Experience",
    experiencePh: "Select your experience",
    cv: "Upload CV",
    photo: "Photo",
    message: "Additional Information",
    messagePh: "Tell us more about yourself...",
    submit: "Submit Application",
  },
  employer: {
    eyebrow: "For Businesses",
    title: "Need Staff?",
    intro:
      "Tell us what you need and we'll provide the right barista talent for your business. Quick, professional, and reliable.",
    bullets: [
      "Pre-screened, skilled baristas ready to work",
      "Fast placement within your city",
      "Ongoing support and replacement guarantee",
    ],
    closedTitle: "Requests are closed",
    closedBody: "We are not taking new staffing requests right now. Please contact us on WhatsApp.",
    successTitle: "Request Submitted!",
    successBody: "We'll contact you soon to discuss your staffing needs.",
    again: "Submit another request",
    formTitle: "Staff Request Form",
    businessName: "Business Name",
    businessNamePh: "Your business name",
    contactPerson: "Contact Person",
    contactPersonPh: "Your full name",
    phone: "Phone Number",
    city: "City",
    cityPh: "e.g. Mogadishu, Hargeisa",
    services: "Services Needed",
    staffType: "Staff Type Needed",
    staffTypePh: "Select staff type",
    staffCount: "Number of Staff",
    staffCountPh: "How many staff do you need?",
    experience: "Experience Required",
    experiencePh: "Select experience level",
    details: "Additional Details",
    detailsPh: "Tell us more about your staffing needs...",
    submit: "Submit Request",
  },
  contact: {
    whatsappGreeting: "Hello Barista Job's, I'm contacting you from your website.",
  },
  footer: {
    quickLinks: "Quick Links",
    services: "Services",
    contact: "Contact",
    whatsapp: "WhatsApp",
  },
  /** Messages the API returns, keyed by their English text. */
  serverErrors: {} as Record<string, string>,
};

export type Dict = typeof en;

const so: Dict = {
  nav: {
    services: "Adeegyada",
    findJob: "Raadi Shaqo",
    hireStaff: "Shaqaale Qoro",
    contact: "Nala Soo Xiriir",
    toggleMenu: "Fur ama xir menu-ga",
    language: "Luqadda",
    switchTo: "Beddel luqadda",
  },
  hero: {
    pillsLead: "Baristayaal xirfad leh oo loogu talagalay",
    pills: ["Maqaaxiyaha Kafeega", "Makhaayadaha", "Hoteellada", "Munaasabadaha"],
    and: "iyo",
    pillsTail: "diyaar u ah maalinta koowaad.",
    scroll: "Hoos u dhaadhac",
  },
  welcome: {
    title: "Af-Soomaali ma ku akhrin lahayd?",
    body: "This website is also available in Somali. Ku akhri bogga oo dhan Af-Soomaali.",
    yes: "Haa, Af-Soomaali",
    no: "Continue in English",
    close: "Xir",
  },
  common: {
    selectPlaceholder: "Dooro…",
    submitting: "Waa la dirayaa...",
    genericError: "Cillad ayaa dhacday. Fadlan mar kale isku day.",
    required: "Waa qasab",
  },
  jobSeeker: {
    eyebrow: "Kuwa Shaqo Doonka ah",
    title: "Shaqo ma Raadinaysaa?",
    intro:
      "Ku biir shabakadayada baristayaasha xirfadda leh. Buuxi foomka, waxaanan kugu xiriirin doonnaa ganacsiyada kafeega ugu wanaagsan magaaladaada.",
    bullets: [
      "Lagugu xiriiriyo maqaayadaha kafeega, makhaayadaha iyo hoteellada ugu sarreeya",
      "Diiwaangelin bilaash ah — shaqo doonka wax lacag ah lagama qaado",
      "Taageero iyo fursado tababar ayaa diyaar ah",
    ],
    closedTitle: "Codsiyada waa xiran yihiin",
    closedBody: "Hadda ma aqbalayno codsiyo cusub. Fadlan dib u soo eeg ama nagala soo xiriir WhatsApp.",
    successTitle: "Codsigaaga waa la gudbiyay!",
    successBody: "Waan dib u eegi doonnaa codsigaaga, dhawaan ayaanan kula soo xiriiri doonnaa.",
    again: "Gudbi codsi kale",
    formTitle: "Foomka Codsiga",
    fullName: "Magaca oo Buuxa",
    fullNamePh: "Geli magacaaga oo buuxa",
    phone: "Lambarka Taleefanka",
    city: "Magaalada",
    cityPh: "tusaale: Muqdisho, Hargeysa",
    position: "Jagada aad Codsanayso",
    positionPh: "Dooro jagada",
    experience: "Khibradda",
    experiencePh: "Dooro khibraddaada",
    cv: "Soo geli CV-gaaga",
    photo: "Sawir",
    message: "Macluumaad Dheeraad ah",
    messagePh: "Wax yar nooga sheeg naftaada...",
    submit: "Dir Codsiga",
  },
  employer: {
    eyebrow: "Ganacsiyada",
    title: "Shaqaale ma u Baahan Tahay?",
    intro:
      "Noo sheeg waxaad u baahan tahay, waxaanan kuu soo helaynaa baristayaasha ku habboon ganacsigaaga. Degdeg, xirfad leh, oo lagu kalsoonaan karo.",
    bullets: [
      "Baristayaal xirfad leh oo horay loo hubiyay, diyaarna u ah shaqada",
      "Shaqo-gelin degdeg ah oo ka dhacda magaaladaada",
      "Taageero joogto ah iyo dammaanad beddelaad",
    ],
    closedTitle: "Codsiyada waa xiran yihiin",
    closedBody: "Hadda ma qaadanayno codsiyo shaqaale oo cusub. Fadlan nagala soo xiriir WhatsApp.",
    successTitle: "Codsigaaga waa la gudbiyay!",
    successBody: "Dhawaan ayaan kula soo xiriiri doonnaa si aan ugala hadalno baahiyahaaga shaqaale.",
    again: "Gudbi codsi kale",
    formTitle: "Foomka Codsiga Shaqaalaha",
    businessName: "Magaca Ganacsiga",
    businessNamePh: "Magaca ganacsigaaga",
    contactPerson: "Qofka Xiriirka",
    contactPersonPh: "Magacaaga oo buuxa",
    phone: "Lambarka Taleefanka",
    city: "Magaalada",
    cityPh: "tusaale: Muqdisho, Hargeysa",
    services: "Adeegyada aad u Baahan Tahay",
    staffType: "Nooca Shaqaalaha",
    staffTypePh: "Dooro nooca shaqaalaha",
    staffCount: "Tirada Shaqaalaha",
    staffCountPh: "Immisa shaqaale ayaad u baahan tahay?",
    experience: "Khibradda loo Baahan Yahay",
    experiencePh: "Dooro heerka khibradda",
    details: "Faahfaahin Dheeraad ah",
    detailsPh: "Wax yar nooga sheeg baahiyahaaga shaqaale...",
    submit: "Dir Codsiga",
  },
  contact: {
    whatsappGreeting: "Asc Barista Job's, waxaan idinkala soo xiriirayaa website-kiinna.",
  },
  footer: {
    quickLinks: "Xiriirro Degdeg ah",
    services: "Adeegyada",
    contact: "Xiriir",
    whatsapp: "WhatsApp",
  },
  serverErrors: {
    "Applications are currently closed": "Codsiyada hadda waa xiran yihiin",
    "Requests are currently closed": "Codsiyada hadda waa xiran yihiin",
    "Please fill in all required fields": "Fadlan buuxi dhammaan meelaha qasabka ah",
    "Files must be 5MB or smaller": "Faylasha waa inay ka yaraadaan 5MB",
    "CV must be a PDF, DOC or DOCX file": "CV-gu waa inuu noqdaa fayl PDF, DOC ama DOCX ah",
    "Photo must be a JPG, PNG or WebP image": "Sawirku waa inuu noqdaa JPG, PNG ama WebP",
    "Failed to submit application": "Codsiga lama gudbin karin. Fadlan mar kale isku day.",
    "Failed to submit request": "Codsiga lama gudbin karin. Fadlan mar kale isku day.",
  },
};

export const dictionaries: Record<Lang, Dict> = { en, so };

export const getDictionary = (lang: Lang): Dict => dictionaries[lang] ?? en;

/** Translate an English API error message, falling back to the original. */
export const translateError = (lang: Lang, message: string): string =>
  getDictionary(lang).serverErrors[message] ?? message;

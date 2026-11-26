"use client";

import type { ContentTranslation, SiteContent } from "@/lib/content-types";
import { Card, inputCls } from "../../_components/ui";

type Update = (fn: (draft: SiteContent) => void) => void;

/** Pairs of [English original, Somali translation] for every translatable text. */
function translationPairs(c: SiteContent): [string, string][] {
  const so = c.translations.so;
  const visibleServices = c.services.filter((s) => s.visible && s.title);
  const options = Array.from(
    new Set([...c.forms.positions, ...c.forms.experienceLevels, ...c.forms.staffTypes, ...c.forms.experienceRequired])
  );
  return [
    [c.tagline, so.tagline],
    ...(c.announcement.enabled && c.announcement.text ? [[c.announcement.text, so.announcement] as [string, string]] : []),
    [c.hero.badge, so.hero.badge],
    [c.hero.titleLead, so.hero.titleLead],
    [c.hero.titleHighlight, so.hero.titleHighlight],
    [c.hero.subtitle, so.hero.subtitle],
    [c.hero.primaryCta, so.hero.primaryCta],
    [c.hero.secondaryCta, so.hero.secondaryCta],
    ...c.hero.stats.map((s, i): [string, string] => [s.label, so.hero.statLabels[i] ?? ""]),
    [c.servicesSection.eyebrow, so.servicesSection.eyebrow],
    [c.servicesSection.title, so.servicesSection.title],
    [c.servicesSection.subtitle, so.servicesSection.subtitle],
    ...visibleServices.flatMap((s): [string, string][] => [
      [s.title, so.services[s.id]?.title ?? ""],
      [s.description, so.services[s.id]?.description ?? ""],
    ]),
    [c.contactSection.eyebrow, so.contactSection.eyebrow],
    [c.contactSection.title, so.contactSection.title],
    [c.contactSection.subtitle, so.contactSection.subtitle],
    ...c.contacts.flatMap((ct): [string, string][] => [
      [ct.title, so.contacts[ct.id]?.title ?? ""],
      [ct.description, so.contacts[ct.id]?.description ?? ""],
    ]),
    [c.footer.about, so.footer.about],
    [c.footer.copyright, so.footer.copyright],
    ...options.map((o): [string, string] => [o, so.options[o] ?? ""]),
  ].filter(([en]) => en.trim()) as [string, string][];
}

export function translationProgress(c: SiteContent) {
  const pairs = translationPairs(c);
  const done = pairs.filter(([, so]) => so.trim()).length;
  return { done, total: pairs.length };
}

export function SomaliEditor({ c, update }: { c: SiteContent; update: Update }) {
  const so = c.translations.so;
  const set = (fn: (t: ContentTranslation) => void) => update((d) => fn(d.translations.so));
  const { done, total } = translationProgress(c);
  const pct = total ? Math.round((done / total) * 100) : 100;
  const options = Array.from(
    new Set([...c.forms.positions, ...c.forms.experienceLevels, ...c.forms.staffTypes, ...c.forms.experienceRequired])
  );

  return (
    <>
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1">
            <h2 className="font-bold text-navy">Somali translation · Af-Soomaali</h2>
            <p className="text-sm text-[var(--gray-500)] mt-0.5">
              Shown at <span className="font-mono">/so</span> when visitors pick <b>SO</b> in the header. Anything left
              empty is shown in English, so the page is never blank.
            </p>
          </div>
          <div className="sm:w-56">
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-[var(--gray-500)]">Translated</span>
              <span className={pct === 100 ? "text-emerald-600" : "text-orange-dark"}>
                {done}/{total} · {pct}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-[var(--gray-100)] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${pct === 100 ? "bg-emerald-500" : "bg-orange"}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>
      </Card>

      <Card title="General & announcement">
        <div className="grid sm:grid-cols-2 gap-4">
          <TField label="Tagline" en={c.tagline} value={so.tagline} onChange={(v) => set((t) => void (t.tagline = v))} />
          <TField
            label="Announcement bar"
            en={c.announcement.text}
            value={so.announcement}
            onChange={(v) => set((t) => void (t.announcement = v))}
          />
        </div>
      </Card>

      <Card title="Hero section">
        <div className="grid sm:grid-cols-2 gap-4">
          <TField label="Badge text" en={c.hero.badge} value={so.hero.badge} onChange={(v) => set((t) => void (t.hero.badge = v))} />
          <div className="hidden sm:block" />
          <TField label="Headline (first part)" en={c.hero.titleLead} value={so.hero.titleLead} onChange={(v) => set((t) => void (t.hero.titleLead = v))} />
          <TField label="Headline (highlighted)" en={c.hero.titleHighlight} value={so.hero.titleHighlight} onChange={(v) => set((t) => void (t.hero.titleHighlight = v))} />
          <div className="sm:col-span-2">
            <TField label="Subtitle" multiline en={c.hero.subtitle} value={so.hero.subtitle} onChange={(v) => set((t) => void (t.hero.subtitle = v))} />
          </div>
          <TField label="Primary button" en={c.hero.primaryCta} value={so.hero.primaryCta} onChange={(v) => set((t) => void (t.hero.primaryCta = v))} />
          <TField label="Secondary button" en={c.hero.secondaryCta} value={so.hero.secondaryCta} onChange={(v) => set((t) => void (t.hero.secondaryCta = v))} />
          {c.hero.stats.map((s, i) => (
            <TField
              key={i}
              label={`Number label · ${s.value}`}
              en={s.label}
              value={so.hero.statLabels[i] ?? ""}
              onChange={(v) =>
                set((t) => {
                  while (t.hero.statLabels.length <= i) t.hero.statLabels.push("");
                  t.hero.statLabels[i] = v;
                })
              }
            />
          ))}
        </div>
      </Card>

      <Card title="Services">
        <div className="grid sm:grid-cols-3 gap-4 mb-5">
          <TField label="Eyebrow" en={c.servicesSection.eyebrow} value={so.servicesSection.eyebrow} onChange={(v) => set((t) => void (t.servicesSection.eyebrow = v))} />
          <TField label="Section title" en={c.servicesSection.title} value={so.servicesSection.title} onChange={(v) => set((t) => void (t.servicesSection.title = v))} />
          <TField label="Section subtitle" en={c.servicesSection.subtitle} value={so.servicesSection.subtitle} onChange={(v) => set((t) => void (t.servicesSection.subtitle = v))} />
        </div>
        <div className="space-y-3">
          {c.services.map((s) => (
            <div key={s.id} className={`border border-[var(--gray-100)] rounded-xl p-4 grid gap-3 ${s.visible ? "" : "opacity-60"}`}>
              <TField
                label={s.visible ? "Service title" : "Service title (hidden on site)"}
                en={s.title}
                value={so.services[s.id]?.title ?? ""}
                onChange={(v) => set((t) => void (t.services[s.id] = { title: v, description: t.services[s.id]?.description ?? "" }))}
              />
              <TField
                label="Description"
                multiline
                en={s.description}
                value={so.services[s.id]?.description ?? ""}
                onChange={(v) => set((t) => void (t.services[s.id] = { title: t.services[s.id]?.title ?? "", description: v }))}
              />
            </div>
          ))}
        </div>
      </Card>

      <Card title="Contact section">
        <div className="grid sm:grid-cols-3 gap-4 mb-5">
          <TField label="Eyebrow" en={c.contactSection.eyebrow} value={so.contactSection.eyebrow} onChange={(v) => set((t) => void (t.contactSection.eyebrow = v))} />
          <TField label="Section title" en={c.contactSection.title} value={so.contactSection.title} onChange={(v) => set((t) => void (t.contactSection.title = v))} />
          <TField label="Section subtitle" en={c.contactSection.subtitle} value={so.contactSection.subtitle} onChange={(v) => set((t) => void (t.contactSection.subtitle = v))} />
        </div>
        <div className="space-y-3">
          {c.contacts.map((ct) => (
            <div key={ct.id} className="border border-[var(--gray-100)] rounded-xl p-4 grid sm:grid-cols-2 gap-3">
              <TField
                label={`Title · ${ct.phoneLabel}`}
                en={ct.title}
                value={so.contacts[ct.id]?.title ?? ""}
                onChange={(v) => set((t) => void (t.contacts[ct.id] = { title: v, description: t.contacts[ct.id]?.description ?? "" }))}
              />
              <TField
                label="Description"
                en={ct.description}
                value={so.contacts[ct.id]?.description ?? ""}
                onChange={(v) => set((t) => void (t.contacts[ct.id] = { title: t.contacts[ct.id]?.title ?? "", description: v }))}
              />
            </div>
          ))}
        </div>
      </Card>

      <Card title="Footer">
        <div className="grid gap-4">
          <TField label="About text" multiline en={c.footer.about} value={so.footer.about} onChange={(v) => set((t) => void (t.footer.about = v))} />
          <TField label="Copyright line" en={c.footer.copyright} value={so.footer.copyright} onChange={(v) => set((t) => void (t.footer.copyright = v))} />
        </div>
      </Card>

      <Card
        title="Form options"
        description="Labels visitors see in the dropdowns. Applications are still saved with the English option, so records stay consistent."
      >
        <div className="grid sm:grid-cols-2 gap-x-4 gap-y-3">
          {options.map((o) => (
            <TField key={o} label={o} en={o} value={so.options[o] ?? ""} onChange={(v) => set((t) => void (t.options[o] = v))} compact />
          ))}
        </div>
      </Card>
    </>
  );
}

function TField({
  label,
  en,
  value,
  onChange,
  multiline,
  compact,
}: {
  label: string;
  en: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  compact?: boolean;
}) {
  const missing = !!en.trim() && !value.trim();
  const cls = `${inputCls} ${missing ? "!border-orange/50 !bg-orange/[0.03]" : ""}`;
  return (
    <label className="block">
      <span className="flex items-center justify-between gap-2 text-sm font-medium text-[var(--gray-700)] mb-1.5">
        <span className="truncate">{label}</span>
        {missing && (
          <span className="shrink-0 text-[10px] font-bold uppercase tracking-wide text-orange-dark bg-orange/10 rounded-full px-2 py-0.5">
            Shows English
          </span>
        )}
      </span>
      {multiline ? (
        <textarea lang="so" rows={3} className={cls} placeholder={en} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input lang="so" className={cls} placeholder={en} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
      {!compact && en && (
        <span className="block text-xs text-[var(--gray-400)] mt-1 line-clamp-2">
          <span className="font-semibold">EN:</span> {en}
        </span>
      )}
    </label>
  );
}

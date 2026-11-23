"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

export interface AdminSessionUser {
  id: string;
  name: string;
  username: string;
  role: "admin" | "staff";
}

const UserContext = createContext<AdminSessionUser | null>(null);
export const AdminUserProvider = UserContext.Provider;

export function useAdminUser(): AdminSessionUser {
  const u = useContext(UserContext);
  if (!u) throw new Error("useAdminUser must be used inside the admin panel");
  return u;
}

/** fetch wrapper that returns parsed JSON and throws Error(message) on failure. */
export async function api<T = unknown>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: init?.body ? { "Content-Type": "application/json", ...init.headers } : init?.headers,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && !url.includes("/auth/")) {
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/admin/login");
  }
  if (!res.ok) throw new Error((data as { error?: string }).error || "Something went wrong");
  return data as T;
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function timeAgo(iso: string) {
  const s = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  const units: [number, string][] = [
    [31536000, "y"],
    [2592000, "mo"],
    [86400, "d"],
    [3600, "h"],
    [60, "m"],
  ];
  for (const [secs, label] of units) if (s >= secs) return `${Math.floor(s / secs)}${label} ago`;
  return "just now";
}

/* ───────────── Icons ───────────── */

const ICONS = {
  dashboard: "M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z",
  users: "M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5C15 14.17 10.33 13 8 13zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z",
  briefcase: "M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z",
  edit: "M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 000-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z",
  shield: "M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z",
  user: "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z",
  phone: "M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1C10.61 21 3 13.39 3 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.46.57 3.58a1 1 0 01-.25 1.01l-2.2 2.2z",
  whatsapp: "M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.14-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.05 21.8a9.87 9.87 0 01-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 01-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 012.89 6.99c0 5.45-4.44 9.88-9.89 9.88zM20.52 3.45A11.8 11.8 0 0012.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 005.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41z",
  copy: "M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z",
  download: "M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z",
  trash: "M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z",
  refresh: "M17.65 6.35A7.96 7.96 0 0012 4a8 8 0 108 8h-2a6 6 0 11-1.76-4.24L13 11h7V4l-2.35 2.35z",
  search: "M15.5 14h-.79l-.28-.27A6.47 6.47 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z",
  plus: "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z",
  check: "M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z",
  close: "M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z",
  menu: "M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z",
  chevron: "M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6z",
  logout: "M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5-5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z",
  external: "M19 19H5V5h7V3H5a2 2 0 00-2 2v14a2 2 0 002 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z",
  key: "M12.65 10A5.99 5.99 0 007 6c-3.31 0-6 2.69-6 6s2.69 6 6 6a5.99 5.99 0 005.65-4H17v4h4v-4h2v-4H12.65zM7 14c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z",
  power: "M13 3h-2v10h2V3zm4.83 2.17l-1.42 1.42A6.92 6.92 0 0119 12c0 3.87-3.13 7-7 7A6.995 6.995 0 018.59 6.58L7.17 5.17A8.932 8.932 0 003 12a9 9 0 0018 0c0-2.74-1.23-5.18-3.17-6.83z",
  bolt: "M7 2v11h3v9l7-12h-4l4-8z",
  sparkle: "M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z",
  clock: "M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z",
  pin: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z",
  file: "M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z",
  arrowUp: "M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8-8 8z",
  globe: "M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm6.93 6h-2.95a15.65 15.65 0 00-1.38-3.56A8.03 8.03 0 0118.92 8zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2s.06 1.34.14 2H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56A7.987 7.987 0 015.08 16zm2.95-8H5.08a7.987 7.987 0 014.33-3.56A15.65 15.65 0 008.03 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66c-.09-.66-.16-1.32-.16-2s.07-1.35.16-2h4.68c.09.65.16 1.32.16 2s-.07 1.34-.16 2zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95a8.03 8.03 0 01-4.33 3.56zM16.36 14c.08-.66.14-1.32.14-2s-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38z",
} as const;
export type IconName = keyof typeof ICONS;

export function AIcon({ name, className = "w-5 h-5" }: { name: IconName; className?: string }) {
  return (
    <svg className={`${className} shrink-0`} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

/* ───────────── Style tokens ───────────── */

export const inputCls =
  "w-full px-3.5 py-2.5 rounded-xl border border-[var(--gray-200)] bg-white text-sm text-navy placeholder:text-[var(--gray-400)] transition focus:outline-none focus:ring-4 focus:ring-orange/15 focus:border-orange";
const btnBase =
  "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100";
export const btnPrimary = `${btnBase} bg-gradient-to-b from-orange-light to-orange hover:from-orange hover:to-orange-dark text-navy-dark shadow-sm shadow-orange/30 hover:shadow-md hover:shadow-orange/40 hover:-translate-y-px`;
export const btnGhost = `${btnBase} border border-[var(--gray-200)] bg-white hover:bg-[var(--gray-50)] hover:border-[var(--gray-300)] text-navy shadow-sm`;
export const btnDanger = `${btnBase} text-red-600 bg-red-50 hover:bg-red-100`;
export const btnSolidDanger = `${btnBase} bg-red-600 hover:bg-red-700 text-white shadow-sm shadow-red-600/30`;
export const btnSm = "!px-3 !py-1.5 !text-xs !rounded-lg";

/** Small icon-led action chip with a color tone. */
const TONES = {
  neutral: "bg-[var(--gray-100)] text-[var(--gray-600)] hover:bg-[var(--gray-200)]",
  orange: "bg-orange/15 text-orange-dark hover:bg-orange/25",
  green: "bg-emerald-50 text-emerald-700 hover:bg-emerald-100",
  blue: "bg-sky-50 text-sky-700 hover:bg-sky-100",
  purple: "bg-violet-50 text-violet-700 hover:bg-violet-100",
  red: "bg-red-50 text-red-600 hover:bg-red-100",
} as const;
export type Tone = keyof typeof TONES;

export function ActionButton({
  icon,
  children,
  tone = "neutral",
  href,
  onClick,
  title,
  disabled,
  external,
}: {
  icon: IconName;
  children?: React.ReactNode;
  tone?: Tone;
  href?: string;
  onClick?: () => void;
  title?: string;
  disabled?: boolean;
  external?: boolean;
}) {
  const cls = `inline-flex items-center gap-1.5 ${children ? "px-3" : "px-2.5"} py-2 rounded-lg text-xs font-semibold transition-all active:scale-95 disabled:opacity-50 ${TONES[tone]}`;
  const inner = (
    <>
      <AIcon name={icon} className="w-4 h-4" />
      {children}
    </>
  );
  if (href)
    return (
      <a href={href} className={cls} title={title} aria-label={title} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {inner}
      </a>
    );
  return (
    <button type="button" onClick={onClick} className={cls} title={title} aria-label={title ?? (typeof children === "string" ? children : undefined)} disabled={disabled}>
      {inner}
    </button>
  );
}

/* ───────────── Layout primitives ───────────── */

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-[var(--gray-700)] mb-1.5">{label}</span>
      {children}
      {hint && <span className="block text-xs text-[var(--gray-400)] mt-1">{hint}</span>}
    </label>
  );
}

export function Card({ title, description, children, actions, className = "" }: { title?: string; description?: string; children: React.ReactNode; actions?: React.ReactNode; className?: string }) {
  return (
    <section className={`bg-white rounded-2xl border border-[var(--gray-100)] shadow-[0_1px_2px_rgba(26,39,68,0.04),0_8px_24px_-12px_rgba(26,39,68,0.10)] ${className}`}>
      {(title || actions) && (
        <header className="flex items-start justify-between gap-4 px-5 sm:px-6 pt-5 pb-3">
          <div>
            {title && <h2 className="font-bold text-navy">{title}</h2>}
            {description && <p className="text-sm text-[var(--gray-500)] mt-0.5">{description}</p>}
          </div>
          {actions}
        </header>
      )}
      <div className="px-5 sm:px-6 pb-5 pt-2">{children}</div>
    </section>
  );
}

export function PageHeader({ title, subtitle, actions, icon }: { title: string; subtitle?: string; actions?: React.ReactNode; icon?: IconName }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 admin-rise">
      <div className="flex items-center gap-3.5 min-w-0">
        {icon && (
          <span className="grid place-items-center w-11 h-11 rounded-2xl bg-gradient-to-br from-navy-light to-navy-dark text-orange shadow-lg shadow-navy/20 shrink-0">
            <AIcon name={icon} />
          </span>
        )}
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight text-navy">{title}</h1>
          {subtitle && <p className="text-sm text-[var(--gray-500)] mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Alert({ kind, children }: { kind: "error" | "success"; children: React.ReactNode }) {
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={`rounded-xl px-4 py-3 text-sm ${
        kind === "error" ? "bg-red-50 text-red-700 border border-red-100" : "bg-green-50 text-green-700 border border-green-100"
      }`}
    >
      {children}
    </div>
  );
}

export function Avatar({ name, src, size = 40 }: { name: string; src?: string; size?: number }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
  const hue = [...name].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 360, 7);
  const style = { width: size, height: size, fontSize: size * 0.38 };
  if (src)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={name} style={style} className="rounded-xl object-cover shrink-0" />;
  return (
    <span
      style={{ ...style, background: `linear-gradient(135deg, hsl(${hue} 70% 55%), hsl(${(hue + 40) % 360} 70% 42%))` }}
      className="grid place-items-center rounded-xl text-white font-bold shrink-0 shadow-sm"
    >
      {initials || "?"}
    </span>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`admin-shimmer rounded-xl ${className}`} />;
}

export function EmptyState({ icon, title, hint }: { icon: IconName; title: string; hint?: string }) {
  return (
    <div className="text-center py-12 px-4">
      <span className="inline-grid place-items-center w-14 h-14 rounded-2xl bg-[var(--gray-100)] text-[var(--gray-400)] mb-3">
        <AIcon name={icon} className="w-7 h-7" />
      </span>
      <p className="font-semibold text-navy">{title}</p>
      {hint && <p className="text-sm text-[var(--gray-400)] mt-1">{hint}</p>}
    </div>
  );
}

const STATUS_STYLES: Record<string, { cls: string; dot: string }> = {
  new: { cls: "bg-sky-50 text-sky-700 ring-sky-200", dot: "bg-sky-500" },
  contacted: { cls: "bg-amber-50 text-amber-700 ring-amber-200", dot: "bg-amber-500" },
  shortlisted: { cls: "bg-violet-50 text-violet-700 ring-violet-200", dot: "bg-violet-500" },
  "in-progress": { cls: "bg-violet-50 text-violet-700 ring-violet-200", dot: "bg-violet-500" },
  placed: { cls: "bg-emerald-50 text-emerald-700 ring-emerald-200", dot: "bg-emerald-500" },
  completed: { cls: "bg-emerald-50 text-emerald-700 ring-emerald-200", dot: "bg-emerald-500" },
  rejected: { cls: "bg-gray-100 text-gray-600 ring-gray-200", dot: "bg-gray-400" },
};
export const statusDot = (s: string) => (STATUS_STYLES[s] ?? STATUS_STYLES.new).dot;

export function StatusBadge({ status }: { status: string }) {
  const st = STATUS_STYLES[status] ?? STATUS_STYLES.new;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize ring-1 ring-inset ${st.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${st.dot} ${status === "new" ? "animate-pulse" : ""}`} />
      {status.replace("-", " ")}
    </span>
  );
}

/* ───────────── Toasts + dialogs ───────────── */

interface Toast {
  id: number;
  kind: "error" | "success";
  text: string;
}
interface ConfirmOpts {
  title: string;
  message?: string;
  confirmLabel?: string;
  danger?: boolean;
}
interface PromptOpts {
  title: string;
  message?: string;
  label: string;
  inputType?: string;
  confirmLabel?: string;
  minLength?: number;
}
type DialogState =
  | ({ type: "confirm"; resolve: (v: boolean) => void } & ConfirmOpts)
  | ({ type: "prompt"; resolve: (v: string | null) => void } & PromptOpts);

interface Feedback {
  ok: (t: string) => void;
  fail: (t: string) => void;
  confirm: (o: ConfirmOpts) => Promise<boolean>;
  prompt: (o: PromptOpts) => Promise<string | null>;
}
const FeedbackContext = createContext<Feedback | null>(null);

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const seq = useRef(0);

  const push = useCallback((kind: Toast["kind"], text: string) => {
    const id = ++seq.current;
    setToasts((t) => [...t.slice(-3), { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  const value = useMemo<Feedback>(
    () => ({
      ok: (t) => push("success", t),
      fail: (t) => push("error", t),
      confirm: (o) => new Promise((resolve) => setDialog({ type: "confirm", resolve, ...o })),
      prompt: (o) => new Promise((resolve) => setDialog({ type: "prompt", resolve, ...o })),
    }),
    [push],
  );

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      <div className="fixed z-[70] bottom-4 right-4 left-4 sm:left-auto flex flex-col gap-2 items-end pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.kind === "error" ? "alert" : "status"}
            className="admin-toast pointer-events-auto flex items-center gap-3 pl-3 pr-4 py-3 rounded-2xl bg-navy-dark text-white text-sm shadow-2xl shadow-navy/40 max-w-sm w-full sm:w-auto"
          >
            <span className={`grid place-items-center w-7 h-7 rounded-full shrink-0 ${t.kind === "success" ? "bg-emerald-500" : "bg-red-500"}`}>
              <AIcon name={t.kind === "success" ? "check" : "close"} className="w-4 h-4" />
            </span>
            {t.text}
          </div>
        ))}
      </div>
      {dialog && (
        <DialogView
          dialog={dialog}
          close={(result) => {
            if (dialog.type === "confirm") dialog.resolve(result === true);
            else dialog.resolve(typeof result === "string" ? result : null);
            setDialog(null);
          }}
        />
      )}
    </FeedbackContext.Provider>
  );
}

function DialogView({ dialog, close }: { dialog: DialogState; close: (r: boolean | string | null) => void }) {
  const [value, setValue] = useState("");
  const danger = dialog.type === "confirm" && dialog.danger;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close(dialog.type === "confirm" ? false : null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center p-4">
      <div className="absolute inset-0 bg-navy-dark/60 backdrop-blur-sm admin-fade" onClick={() => close(dialog.type === "confirm" ? false : null)} />
      <form
        role="dialog"
        aria-modal="true"
        onSubmit={(e) => {
          e.preventDefault();
          close(dialog.type === "confirm" ? true : value);
        }}
        className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 admin-pop"
      >
        <span className={`grid place-items-center w-12 h-12 rounded-2xl mb-4 ${danger ? "bg-red-50 text-red-600" : "bg-orange/15 text-orange-dark"}`}>
          <AIcon name={danger ? "trash" : dialog.type === "prompt" ? "key" : "bolt"} className="w-6 h-6" />
        </span>
        <h3 className="text-lg font-bold text-navy">{dialog.title}</h3>
        {dialog.message && <p className="text-sm text-[var(--gray-500)] mt-1.5">{dialog.message}</p>}
        {dialog.type === "prompt" && (
          <label className="block mt-4">
            <span className="block text-sm font-medium text-[var(--gray-700)] mb-1.5">{dialog.label}</span>
            <input
              autoFocus
              required
              minLength={dialog.minLength}
              type={dialog.inputType ?? "text"}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className={inputCls}
            />
          </label>
        )}
        <div className="flex justify-end gap-2 mt-6">
          <button type="button" className={btnGhost} onClick={() => close(dialog.type === "confirm" ? false : null)}>
            Cancel
          </button>
          <button type="submit" autoFocus={dialog.type === "confirm"} className={danger ? btnSolidDanger : btnPrimary}>
            {dialog.confirmLabel ?? "Confirm"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function useFeedback(): Feedback {
  const f = useContext(FeedbackContext);
  if (!f) throw new Error("useFeedback must be used inside the admin panel");
  return f;
}

/** Toast-based flash. `flash` is kept for API compatibility and renders nothing. */
export function useFlash() {
  const { ok, fail } = useFeedback();
  return { flash: null as React.ReactNode, ok, fail };
}

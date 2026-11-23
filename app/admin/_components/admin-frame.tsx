"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AIcon, AdminUserProvider, Avatar, FeedbackProvider, api, type AdminSessionUser, type IconName } from "./ui";

interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  adminOnly: boolean;
  hint: string;
}

const NAV: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: "dashboard", adminOnly: false, hint: "Overview & stats" },
  { href: "/admin/job-seekers", label: "Job Seekers", icon: "users", adminOnly: false, hint: "Review applications" },
  { href: "/admin/employers", label: "Business Requests", icon: "briefcase", adminOnly: false, hint: "Staffing requests" },
  { href: "/admin/content", label: "Site Content", icon: "edit", adminOnly: true, hint: "Edit the website" },
  { href: "/admin/users", label: "Team & Access", icon: "shield", adminOnly: true, hint: "Manage your team" },
  { href: "/admin/account", label: "My Account", icon: "user", adminOnly: false, hint: "Profile & password" },
];

function download(url: string) {
  const a = document.createElement("a");
  a.href = url;
  a.click();
}

function publicSiteUrl() {
  const { protocol, host, hostname } = window.location;
  return hostname.startsWith("admin.") ? `${protocol}//${host.replace(/^admin\./, "")}/` : "/";
}

export default function AdminFrame({ user, children }: { user: AdminSessionUser; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [palette, setPalette] = useState(false);
  const items = NAV.filter((n) => !n.adminOnly || user.role === "admin");
  const current = items.find((n) => (n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href))) ?? items[0];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function logout() {
    await api("/api/admin/auth/logout", { method: "POST" }).catch(() => undefined);
    router.push("/admin/login");
    router.refresh();
  }

  const nav = (
    <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
      <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/35">Workspace</div>
      {items.map((n) => {
        const active = n === current;
        return (
          <Link
            key={n.href}
            href={n.href}
            onClick={() => setOpen(false)}
            className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
              active
                ? "bg-gradient-to-r from-orange to-orange-light text-navy-dark shadow-lg shadow-orange/25"
                : "text-white/65 hover:bg-white/8 hover:text-white hover:translate-x-0.5"
            }`}
          >
            <AIcon name={n.icon} className={`w-[18px] h-[18px] ${active ? "" : "text-white/50 group-hover:text-orange"}`} />
            {n.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <AdminUserProvider value={user}>
      <FeedbackProvider>
        <div className="min-h-screen bg-[var(--gray-50)] lg:flex">
          {/* Desktop sidebar */}
          <aside className="hidden lg:flex lg:flex-col w-72 shrink-0 text-white sticky top-0 h-screen bg-gradient-to-b from-navy via-navy to-navy-dark relative overflow-hidden">
            <div className="absolute inset-0 admin-grid-bg pointer-events-none" />
            <div className="absolute -top-24 -left-24 w-64 h-64 rounded-full bg-orange/20 blur-3xl pointer-events-none" />
            <Brand />
            {nav}
            <SidebarFooter user={user} onLogout={logout} />
          </aside>

          <div className="flex-1 min-w-0 flex flex-col">
            {/* Mobile top bar */}
            <header className="lg:hidden bg-navy text-white flex items-center justify-between px-4 h-14 sticky top-0 z-30 shadow-lg shadow-navy/20">
              <span className="flex items-center gap-2 font-bold text-sm">
                <Image src="/logo.png" alt="" width={28} height={28} className="w-7 h-7" />
                BARISTA JOB&apos;S
              </span>
              <div className="flex items-center gap-1">
                <button onClick={() => setPalette(true)} aria-label="Quick actions" className="p-2 rounded-lg hover:bg-white/10">
                  <AIcon name="search" />
                </button>
                <button onClick={() => setOpen(!open)} aria-label="Toggle menu" className="p-2 rounded-lg hover:bg-white/10">
                  <AIcon name={open ? "close" : "menu"} />
                </button>
              </div>
            </header>
            {open && (
              <div className="lg:hidden bg-navy text-white sticky top-14 z-30 border-t border-white/10 admin-fade max-h-[calc(100vh-3.5rem)] overflow-y-auto">
                {nav}
                <SidebarFooter user={user} onLogout={logout} />
              </div>
            )}

            {/* Desktop top bar */}
            <div className="hidden lg:flex items-center justify-between gap-4 px-8 h-16 sticky top-0 z-20 bg-[var(--gray-50)]/80 backdrop-blur-md border-b border-[var(--gray-100)]">
              <div className="flex items-center gap-2 text-sm text-[var(--gray-400)]">
                <span>Admin</span>
                <AIcon name="chevron" className="w-4 h-4" />
                <span className="font-semibold text-navy">{current.label}</span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setPalette(true)}
                  className="flex items-center gap-3 pl-3 pr-2 py-2 w-72 rounded-xl bg-white border border-[var(--gray-200)] text-sm text-[var(--gray-400)] hover:border-orange/60 hover:shadow-md transition-all"
                >
                  <AIcon name="search" className="w-4 h-4" />
                  <span className="flex-1 text-left">Search or jump to...</span>
                  <kbd className="px-1.5 py-0.5 rounded-md bg-[var(--gray-100)] text-[11px] font-semibold text-[var(--gray-500)]">⌘K</kbd>
                </button>
                <button
                  onClick={() => window.open(publicSiteUrl(), "_blank", "noopener")}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-navy text-white text-sm font-semibold hover:bg-navy-light transition-colors"
                >
                  <AIcon name="globe" className="w-4 h-4 text-orange" />
                  View site
                </button>
                <Avatar name={user.name} size={36} />
              </div>
            </div>

            <main key={pathname} className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 admin-rise">
              {children}
            </main>
          </div>
        </div>
        {palette && <CommandPalette items={items} onClose={() => setPalette(false)} onLogout={logout} />}
      </FeedbackProvider>
    </AdminUserProvider>
  );
}

function Brand() {
  return (
    <div className="relative flex items-center gap-3 px-5 h-16 border-b border-white/10">
      <span className="grid place-items-center w-10 h-10 rounded-xl bg-white/10 ring-1 ring-white/15">
        <Image src="/logo.png" alt="" width={28} height={28} className="w-7 h-7" />
      </span>
      <div>
        <div className="font-extrabold text-sm leading-tight tracking-wide">BARISTA JOB&apos;S</div>
        <div className="text-[11px] text-orange font-semibold uppercase tracking-widest">Control Center</div>
      </div>
    </div>
  );
}

function SidebarFooter({ user, onLogout }: { user: AdminSessionUser; onLogout: () => void }) {
  return (
    <div className="relative p-3 border-t border-white/10">
      <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-white/6 ring-1 ring-white/10">
        <Avatar name={user.name} size={38} />
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold truncate">{user.name}</div>
          <div className="text-xs text-white/50 truncate">
            @{user.username} ·{" "}
            <span className={user.role === "admin" ? "text-orange" : ""}>{user.role === "admin" ? "Admin" : "Staff"}</span>
          </div>
        </div>
        <button onClick={onLogout} title="Sign out" aria-label="Sign out" className="p-2 rounded-lg text-white/60 hover:text-red-300 hover:bg-white/10 transition-colors">
          <AIcon name="logout" className="w-[18px] h-[18px]" />
        </button>
      </div>
    </div>
  );
}

function CommandPalette({ items, onClose, onLogout }: { items: NavItem[]; onClose: () => void; onLogout: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);

  const commands = useMemo(() => {
    type Cmd = { label: string; hint: string; icon: IconName; group: string; run: () => void };
    const list: Cmd[] = items.map((n) => ({ label: n.label, hint: n.hint, icon: n.icon, group: "Go to", run: () => router.push(n.href) }));
    list.push(
      { label: "Export job seekers (CSV)", hint: "Download all applications", icon: "download", group: "Actions", run: () => download("/api/admin/records/job-seekers?format=csv") },
      { label: "Export business requests (CSV)", hint: "Download all requests", icon: "download", group: "Actions", run: () => download("/api/admin/records/employers?format=csv") },
      { label: "Open public website", hint: "Opens in a new tab", icon: "globe", group: "Actions", run: () => window.open(publicSiteUrl(), "_blank", "noopener") },
      { label: "Sign out", hint: "End this session", icon: "logout", group: "Actions", run: onLogout },
    );
    return list;
  }, [items, router, onLogout]);

  const results = commands.filter((c) => `${c.label} ${c.hint}`.toLowerCase().includes(q.trim().toLowerCase()));
  const active = Math.min(idx, Math.max(results.length - 1, 0));

  function run(i: number) {
    const c = results[i];
    if (!c) return;
    onClose();
    c.run();
  }

  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center pt-[12vh] px-4">
      <div className="absolute inset-0 bg-navy-dark/60 backdrop-blur-sm admin-fade" onClick={onClose} />
      <div
        className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden admin-pop"
        role="dialog"
        aria-modal="true"
        aria-label="Quick actions"
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
          else if (e.key === "ArrowDown") {
            e.preventDefault();
            setIdx(Math.min(active + 1, results.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setIdx(Math.max(active - 1, 0));
          }
          else if (e.key === "Enter") run(active);
        }}
      >
        <div className="flex items-center gap-3 px-5 border-b border-[var(--gray-100)]">
          <AIcon name="search" className="w-5 h-5 text-[var(--gray-400)]" />
          <input
            autoFocus
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setIdx(0);
            }}
            placeholder="Type a command or page..."
            className="flex-1 py-4 text-base outline-none placeholder:text-[var(--gray-400)] text-navy"
          />
          <kbd className="px-1.5 py-0.5 rounded-md bg-[var(--gray-100)] text-[11px] font-semibold text-[var(--gray-500)]">ESC</kbd>
        </div>
        <ul className="max-h-80 overflow-y-auto p-2 admin-scroll">
          {results.length === 0 && <li className="py-8 text-center text-sm text-[var(--gray-400)]">No matching commands</li>}
          {results.map((c, i) => (
            <li key={c.label}>
              {(i === 0 || results[i - 1].group !== c.group) && (
                <div className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--gray-400)]">{c.group}</div>
              )}
              <button
                onMouseMove={() => setIdx(i)}
                onClick={() => run(i)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${i === active ? "bg-orange/12 ring-1 ring-orange/30" : ""}`}
              >
                <span className={`grid place-items-center w-9 h-9 rounded-lg ${i === active ? "bg-orange text-navy-dark" : "bg-[var(--gray-100)] text-[var(--gray-500)]"}`}>
                  <AIcon name={c.icon} className="w-[18px] h-[18px]" />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-semibold text-navy">{c.label}</span>
                  <span className="block text-xs text-[var(--gray-400)]">{c.hint}</span>
                </span>
                {i === active && <kbd className="text-[11px] font-semibold text-[var(--gray-400)]">↵</kbd>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

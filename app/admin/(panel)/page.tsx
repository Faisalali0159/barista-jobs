"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AIcon, Avatar, Card, EmptyState, Skeleton, StatusBadge, api, statusDot, timeAgo, useAdminUser, type IconName } from "../_components/ui";

interface Row {
  id: string;
  status: string;
  city: string;
  createdAt: string;
  fullName?: string;
  position?: string;
  photoPath?: string;
  businessName?: string;
  staffType?: string;
  staffCount?: number;
}

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export default function DashboardPage() {
  const user = useAdminUser();
  const [seekers, setSeekers] = useState<Row[]>([]);
  const [employers, setEmployers] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api<Row[]>("/api/admin/records/job-seekers"), api<Row[]>("/api/admin/records/employers")])
      .then(([s, e]) => {
        setSeekers(s);
        setEmployers(e);
      })
      .finally(() => setLoading(false));
  }, []);

  const newSeekers = seekers.filter((s) => s.status === "new").length;
  const newEmployers = employers.filter((s) => s.status === "new").length;
  const staffNeeded = employers
    .filter((e) => e.status !== "completed" && e.status !== "rejected")
    .reduce((sum, e) => sum + (e.staffCount ?? 0), 0);
  const cities = new Set([...seekers, ...employers].map((r) => r.city)).size;
  const needsAttention = newSeekers + newEmployers;

  const actions: { href: string; label: string; sub: string; icon: IconName; admin?: boolean }[] = [
    { href: "/admin/job-seekers", label: "Review applicants", sub: `${newSeekers} waiting`, icon: "users" },
    { href: "/admin/employers", label: "Answer requests", sub: `${newEmployers} waiting`, icon: "briefcase" },
    { href: "/admin/content", label: "Edit website", sub: "Update live content", icon: "edit", admin: true },
    { href: "/admin/users", label: "Manage team", sub: "Add or remove access", icon: "shield", admin: true },
  ];

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy via-navy-light to-navy-dark text-white p-6 sm:p-8 shadow-xl shadow-navy/20">
        <div className="absolute inset-0 admin-grid-bg" />
        <div className="absolute -right-10 -top-10 w-60 h-60 rounded-full bg-orange/30 blur-3xl admin-float" />
        <div className="absolute right-24 bottom-[-4rem] w-48 h-48 rounded-full bg-sky-400/20 blur-3xl admin-float [animation-delay:-3s]" />
        <div className="relative flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5">
          <div>
            <p className="text-orange font-semibold text-sm">{greeting()} 👋</p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1">{user.name.split(" ")[0]}, welcome back</h1>
            <p className="text-white/65 mt-2 max-w-md text-sm sm:text-base">
              {loading
                ? "Loading your latest activity..."
                : needsAttention > 0
                  ? `${needsAttention} new ${needsAttention === 1 ? "item needs" : "items need"} your attention today.`
                  : "You're all caught up. Nothing is waiting for you."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/job-seekers" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange text-navy-dark text-sm font-bold hover:bg-orange-light transition-all active:scale-95 shadow-lg shadow-orange/30">
              <AIcon name="users" className="w-4 h-4" /> Applicants
            </Link>
            <Link href="/admin/employers" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 ring-1 ring-white/20 text-sm font-semibold hover:bg-white/20 transition-all active:scale-95">
              <AIcon name="briefcase" className="w-4 h-4" /> Requests
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-32" />)
        ) : (
          <>
            <Stat label="New applications" value={newSeekers} sub={`${seekers.length} total`} href="/admin/job-seekers" icon="users" color="from-sky-500 to-blue-600" />
            <Stat label="New business requests" value={newEmployers} sub={`${employers.length} total`} href="/admin/employers" icon="briefcase" color="from-orange to-orange-dark" />
            <Stat label="Open staff needed" value={staffNeeded} sub="from active requests" icon="bolt" color="from-violet-500 to-purple-600" />
            <Stat label="Cities reached" value={cities} sub="across both lists" icon="pin" color="from-emerald-500 to-teal-600" />
          </>
        )}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {actions
          .filter((a) => !a.admin || user.role === "admin")
          .map((a) => (
            <Link
              key={a.href}
              href={a.href}
              className="group flex items-center gap-3 p-4 rounded-2xl bg-white border border-[var(--gray-100)] hover:border-orange/50 hover:shadow-lg hover:shadow-orange/10 hover:-translate-y-0.5 transition-all"
            >
              <span className="grid place-items-center w-11 h-11 rounded-xl bg-navy/5 text-navy group-hover:bg-orange group-hover:text-navy-dark transition-colors">
                <AIcon name={a.icon} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-navy text-sm truncate">{a.label}</span>
                <span className="block text-xs text-[var(--gray-400)] truncate">{a.sub}</span>
              </span>
              <AIcon name="chevron" className="w-4 h-4 text-[var(--gray-300)] group-hover:text-orange group-hover:translate-x-0.5 transition-all" />
            </Link>
          ))}
      </div>

      {/* Pipelines */}
      {!loading && (
        <div className="grid lg:grid-cols-2 gap-6">
          <Pipeline title="Applicant pipeline" rows={seekers} stages={["new", "contacted", "shortlisted", "placed", "rejected"]} />
          <Pipeline title="Request pipeline" rows={employers} stages={["new", "contacted", "in-progress", "completed", "rejected"]} />
        </div>
      )}

      {/* Recent */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card title="Latest applications" actions={<ViewAll href="/admin/job-seekers" />}>
          {loading ? (
            <ListSkeleton />
          ) : seekers.length === 0 ? (
            <EmptyState icon="users" title="No applications yet" hint="They'll show up here as soon as someone applies." />
          ) : (
            <ul className="divide-y divide-[var(--gray-100)]">
              {seekers.slice(0, 5).map((s) => (
                <li key={s.id}>
                  <Link href="/admin/job-seekers" className="py-3 flex items-center gap-3 rounded-xl hover:bg-[var(--gray-50)] -mx-2 px-2 transition-colors">
                    <Avatar name={s.fullName ?? "?"} src={s.photoPath} />
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-navy truncate">{s.fullName}</div>
                      <div className="text-xs text-[var(--gray-400)] truncate">{s.position} · {s.city} · {timeAgo(s.createdAt)}</div>
                    </div>
                    <StatusBadge status={s.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Latest business requests" actions={<ViewAll href="/admin/employers" />}>
          {loading ? (
            <ListSkeleton />
          ) : employers.length === 0 ? (
            <EmptyState icon="briefcase" title="No requests yet" hint="Business staffing requests will appear here." />
          ) : (
            <ul className="divide-y divide-[var(--gray-100)]">
              {employers.slice(0, 5).map((s) => (
                <li key={s.id}>
                  <Link href="/admin/employers" className="py-3 flex items-center gap-3 rounded-xl hover:bg-[var(--gray-50)] -mx-2 px-2 transition-colors">
                    <Avatar name={s.businessName ?? "?"} />
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-navy truncate">{s.businessName}</div>
                      <div className="text-xs text-[var(--gray-400)] truncate">{s.staffType} × {s.staffCount} · {timeAgo(s.createdAt)}</div>
                    </div>
                    <StatusBadge status={s.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

function ViewAll({ href }: { href: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold text-orange-dark hover:text-orange">
      View all <AIcon name="chevron" className="w-4 h-4" />
    </Link>
  );
}

function ListSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }, (_, i) => (
        <Skeleton key={i} className="h-12" />
      ))}
    </div>
  );
}

function Stat({ label, value, sub, href, icon, color }: { label: string; value: number; sub?: string; href?: string; icon: IconName; color: string }) {
  const body = (
    <div className="relative overflow-hidden bg-white rounded-2xl p-5 border border-[var(--gray-100)] h-full shadow-[0_1px_2px_rgba(26,39,68,0.04)] hover:shadow-xl hover:shadow-navy/10 hover:-translate-y-0.5 transition-all">
      <span className={`absolute -right-5 -top-5 w-24 h-24 rounded-full bg-gradient-to-br ${color} opacity-10`} />
      <span className={`grid place-items-center w-10 h-10 rounded-xl bg-gradient-to-br ${color} text-white shadow-md`}>
        <AIcon name={icon} className="w-5 h-5" />
      </span>
      <div className="text-3xl font-extrabold text-navy mt-3 tabular-nums">{value}</div>
      <div className="text-sm font-medium text-[var(--gray-600)]">{label}</div>
      {sub && <div className="text-xs text-[var(--gray-400)] mt-0.5">{sub}</div>}
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

function Pipeline({ title, rows, stages }: { title: string; rows: Row[]; stages: string[] }) {
  const total = rows.length;
  return (
    <Card title={title} description={`${total} total`}>
      {total === 0 ? (
        <p className="text-sm text-[var(--gray-400)] py-4 text-center">Nothing to chart yet</p>
      ) : (
        <>
          <div className="flex h-3 rounded-full overflow-hidden bg-[var(--gray-100)]">
            {stages.map((s) => {
              const n = rows.filter((r) => r.status === s).length;
              return n ? <div key={s} className={`${statusDot(s)} transition-all`} style={{ width: `${(n / total) * 100}%` }} title={`${s}: ${n}`} /> : null;
            })}
          </div>
          <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 mt-4">
            {stages.map((s) => (
              <li key={s} className="flex items-center gap-2 text-sm">
                <span className={`w-2.5 h-2.5 rounded-full ${statusDot(s)}`} />
                <span className="capitalize text-[var(--gray-600)]">{s.replace("-", " ")}</span>
                <span className="ml-auto font-bold text-navy tabular-nums">{rows.filter((r) => r.status === s).length}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}

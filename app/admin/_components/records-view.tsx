"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AIcon,
  ActionButton,
  Avatar,
  Card,
  EmptyState,
  PageHeader,
  Skeleton,
  StatusBadge,
  api,
  btnGhost,
  btnPrimary,
  btnSm,
  formatDate,
  inputCls,
  statusDot,
  timeAgo,
  useAdminUser,
  useFeedback,
} from "./ui";

type Kind = "job-seekers" | "employers";

interface BaseRecord {
  id: string;
  phone: string;
  city: string;
  status: string;
  notes?: string;
  message?: string;
  details?: string;
  createdAt: string;
  [key: string]: unknown;
}

const STATUSES: Record<Kind, string[]> = {
  "job-seekers": ["new", "contacted", "shortlisted", "placed", "rejected"],
  employers: ["new", "contacted", "in-progress", "completed", "rejected"],
};

const digits = (p: string) => p.replace(/\D/g, "");

export default function RecordsView({ kind }: { kind: Kind }) {
  const user = useAdminUser();
  const { ok, fail, confirm } = useFeedback();
  const isSeekers = kind === "job-seekers";
  const [rows, setRows] = useState<BaseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [reloadKey, setReloadKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api<BaseRecord[]>(`/api/admin/records/${kind}`)
      .then((data) => !cancelled && setRows(data))
      .catch((e) => !cancelled && fail(e instanceof Error ? e.message : "Failed to load"))
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
          setRefreshing(false);
        }
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, reloadKey]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (!q) return true;
      return JSON.stringify(Object.values(r)).toLowerCase().includes(q);
    });
  }, [rows, query, statusFilter]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    rows.forEach((r) => (c[r.status] = (c[r.status] ?? 0) + 1));
    return c;
  }, [rows]);

  const titleOf = (r: BaseRecord) => String(isSeekers ? r.fullName : r.businessName);

  async function patch(id: string, body: { status?: string; notes?: string }, quiet = false) {
    try {
      const updated = await api<BaseRecord>(`/api/admin/records/${kind}/${id}`, { method: "PATCH", body: JSON.stringify(body) });
      setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...updated } : r)));
      if (!quiet) ok(body.status ? `Marked as ${body.status.replace("-", " ")}` : "Saved");
      return true;
    } catch (e) {
      fail(e instanceof Error ? e.message : "Save failed");
      return false;
    }
  }

  async function remove(r: BaseRecord) {
    const yes = await confirm({
      title: `Delete ${titleOf(r)}?`,
      message: "This permanently removes the record and any uploaded files. It cannot be undone.",
      confirmLabel: "Delete permanently",
      danger: true,
    });
    if (!yes) return;
    try {
      await api(`/api/admin/records/${kind}/${r.id}`, { method: "DELETE" });
      setRows((rs) => rs.filter((x) => x.id !== r.id));
      setSelected((s) => (s.delete(r.id), new Set(s)));
      ok("Deleted");
    } catch (e) {
      fail(e instanceof Error ? e.message : "Delete failed");
    }
  }

  async function bulkStatus(status: string) {
    const ids = [...selected];
    const results = await Promise.all(ids.map((id) => patch(id, { status }, true)));
    const done = results.filter(Boolean).length;
    ok(`${done} ${done === 1 ? "record" : "records"} marked as ${status.replace("-", " ")}`);
    setSelected(new Set());
  }

  async function bulkDelete() {
    const ids = [...selected];
    const yes = await confirm({
      title: `Delete ${ids.length} ${ids.length === 1 ? "record" : "records"}?`,
      message: "They and their uploaded files will be permanently removed.",
      confirmLabel: "Delete all selected",
      danger: true,
    });
    if (!yes) return;
    const results = await Promise.all(
      ids.map((id) =>
        api(`/api/admin/records/${kind}/${id}`, { method: "DELETE" }).then(
          () => id,
          () => null,
        ),
      ),
    );
    const gone = new Set(results.filter((x): x is string => !!x));
    setRows((rs) => rs.filter((r) => !gone.has(r.id)));
    setSelected(new Set());
    ok(`${gone.size} deleted`);
  }

  async function copy(text: string, what: string) {
    try {
      await navigator.clipboard.writeText(text);
      ok(`${what} copied`);
    } catch {
      fail("Could not copy");
    }
  }

  const allVisibleSelected = filtered.length > 0 && filtered.every((r) => selected.has(r.id));
  const toggleAll = () => setSelected(allVisibleSelected ? new Set() : new Set(filtered.map((r) => r.id)));
  const toggleOne = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (!n.delete(id)) n.add(id);
      return n;
    });

  const nextStatus = (r: BaseRecord) => {
    const list = STATUSES[kind];
    const i = list.indexOf(r.status);
    return i >= 0 && i < list.length - 2 ? list[i + 1] : null;
  };

  return (
    <>
      <PageHeader
        icon={isSeekers ? "users" : "briefcase"}
        title={isSeekers ? "Job Seekers" : "Business Requests"}
        subtitle={isSeekers ? "Applications submitted from the website" : "Staffing requests from businesses"}
        actions={
          <>
            <button
              onClick={() => {
                setRefreshing(true);
                setReloadKey((k) => k + 1);
              }}
              className={btnGhost}
            >
              <AIcon name="refresh" className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} /> Refresh
            </button>
            <a href={`/api/admin/records/${kind}?format=csv`} className={btnPrimary}>
              <AIcon name="download" className="w-4 h-4" /> Export CSV
            </a>
          </>
        }
      />

      <div className="space-y-4">
        {/* Filter pills + search */}
        <Card>
          <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
            <div className="relative flex-1">
              <AIcon name="search" className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--gray-400)]" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, phone, city..." className={`${inputCls} !pl-10`} />
            </div>
            <div className="flex flex-wrap gap-2">
              {["all", ...STATUSES[kind]].map((s) => {
                const active = statusFilter === s;
                const n = s === "all" ? rows.length : (counts[s] ?? 0);
                return (
                  <button
                    key={s}
                    onClick={() => setStatusFilter(s)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition-all active:scale-95 ${
                      active ? "bg-navy text-white shadow-md shadow-navy/25" : "bg-[var(--gray-100)] text-[var(--gray-600)] hover:bg-[var(--gray-200)]"
                    }`}
                  >
                    {s !== "all" && <span className={`w-1.5 h-1.5 rounded-full ${statusDot(s)}`} />}
                    {s.replace("-", " ")}
                    <span className={`px-1.5 rounded-full text-[10px] ${active ? "bg-white/20" : "bg-white"}`}>{n}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Card>

        {/* Bulk bar */}
        {selected.size > 0 && (
          <div className="sticky top-20 z-10 flex flex-wrap items-center gap-2 px-4 py-3 rounded-2xl bg-navy text-white shadow-xl shadow-navy/30 admin-pop">
            <span className="font-semibold text-sm mr-auto">{selected.size} selected</span>
            <select
              value=""
              onChange={(e) => e.target.value && bulkStatus(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-white/10 text-sm font-medium capitalize ring-1 ring-white/20 focus:outline-none [&>option]:text-navy"
            >
              <option value="">Set status…</option>
              {STATUSES[kind].map((s) => (
                <option key={s} value={s}>
                  {s.replace("-", " ")}
                </option>
              ))}
            </select>
            {user.role === "admin" && (
              <button onClick={bulkDelete} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500 hover:bg-red-600 text-sm font-semibold transition-colors">
                <AIcon name="trash" className="w-4 h-4" /> Delete
              </button>
            )}
            <button onClick={() => setSelected(new Set())} className="p-1.5 rounded-lg hover:bg-white/10" aria-label="Clear selection">
              <AIcon name="close" className="w-4 h-4" />
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-[76px]" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <Card>
            <EmptyState
              icon={rows.length === 0 ? (isSeekers ? "users" : "briefcase") : "search"}
              title={rows.length === 0 ? "Nothing here yet" : "No results match your filters"}
              hint={rows.length === 0 ? "New submissions from the website will appear here." : "Try a different search or status."}
            />
          </Card>
        ) : (
          <>
            <label className="flex items-center gap-2 px-1 text-xs font-medium text-[var(--gray-500)] cursor-pointer w-fit">
              <input type="checkbox" checked={allVisibleSelected} onChange={toggleAll} className="w-4 h-4 accent-orange" />
              Select all {filtered.length}
            </label>
            {filtered.map((r, i) => {
              const open = openId === r.id;
              const title = titleOf(r);
              const next = nextStatus(r);
              const checked = selected.has(r.id);
              return (
                <article
                  key={r.id}
                  style={{ animationDelay: `${Math.min(i, 8) * 30}ms` }}
                  className={`admin-rise bg-white rounded-2xl border transition-all ${
                    checked ? "border-orange ring-2 ring-orange/20" : open ? "border-[var(--gray-200)] shadow-lg shadow-navy/5" : "border-[var(--gray-100)] hover:border-[var(--gray-200)] hover:shadow-md"
                  }`}
                >
                  <div className="flex items-center gap-3 px-4 py-3.5">
                    <input type="checkbox" checked={checked} onChange={() => toggleOne(r.id)} aria-label={`Select ${title}`} className="w-4 h-4 accent-orange shrink-0" />
                    <button onClick={() => setOpenId(open ? null : r.id)} className="flex-1 min-w-0 flex items-center gap-3 text-left" aria-expanded={open}>
                      <Avatar name={title} src={isSeekers && typeof r.photoPath === "string" ? r.photoPath : undefined} size={44} />
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold text-navy truncate">{title}</span>
                        <span className="block text-sm text-[var(--gray-500)] truncate">
                          {isSeekers ? `${r.position} · ${r.experience} · ${r.city}` : `${r.staffType} × ${r.staffCount} · ${r.city}`}
                        </span>
                      </span>
                      <span className="hidden md:block text-xs text-[var(--gray-400)] whitespace-nowrap" title={formatDate(r.createdAt)}>
                        {timeAgo(r.createdAt)}
                      </span>
                      <StatusBadge status={r.status} />
                    </button>

                    {/* Quick actions */}
                    <div className="hidden sm:flex items-center gap-1.5">
                      <ActionButton icon="phone" tone="green" href={`tel:${r.phone}`} title="Call" />
                      <ActionButton icon="whatsapp" tone="green" href={`https://wa.me/${digits(r.phone)}`} external title="WhatsApp" />
                      {next && (
                        <ActionButton icon="check" tone="orange" onClick={() => patch(r.id, { status: next })} title={`Mark ${next.replace("-", " ")}`}>
                          <span className="hidden xl:inline capitalize">{next.replace("-", " ")}</span>
                        </ActionButton>
                      )}
                    </div>
                    <AIcon name="chevron" className={`w-5 h-5 text-[var(--gray-300)] transition-transform shrink-0 ${open ? "rotate-90" : ""}`} />
                  </div>

                  {open && (
                    <div className="px-4 sm:px-5 pb-5 border-t border-[var(--gray-100)] pt-5 space-y-5 admin-fade">
                      {/* Mobile quick actions */}
                      <div className="flex flex-wrap gap-2 sm:hidden">
                        <ActionButton icon="phone" tone="green" href={`tel:${r.phone}`}>Call</ActionButton>
                        <ActionButton icon="whatsapp" tone="green" href={`https://wa.me/${digits(r.phone)}`} external>WhatsApp</ActionButton>
                      </div>

                      <div className="flex gap-4 items-start">
                        {isSeekers && typeof r.photoPath === "string" && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={r.photoPath} alt={title} className="w-24 h-24 rounded-2xl object-cover shadow-md" />
                        )}
                        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm flex-1">
                          <Info label="Phone">
                            <a href={`tel:${r.phone}`} className="text-orange-dark hover:underline">{r.phone}</a>
                          </Info>
                          <Info label="City">{r.city}</Info>
                          {isSeekers ? (
                            <>
                              <Info label="Position">{String(r.position)}</Info>
                              <Info label="Experience">{String(r.experience)}</Info>
                            </>
                          ) : (
                            <>
                              <Info label="Contact person">{String(r.contactPerson)}</Info>
                              <Info label="Staff type">{String(r.staffType)}</Info>
                              <Info label="Staff needed">{String(r.staffCount)}</Info>
                              {typeof r.experienceRequired === "string" && <Info label="Experience required">{r.experienceRequired}</Info>}
                            </>
                          )}
                          <Info label="Received">{formatDate(r.createdAt)}</Info>
                        </dl>
                      </div>

                      {!isSeekers && Array.isArray(r.services) && r.services.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {(r.services as string[]).map((s) => (
                            <span key={s} className="px-2.5 py-1 bg-orange/15 text-orange-dark text-xs font-semibold rounded-lg">{s}</span>
                          ))}
                        </div>
                      )}

                      {(r.message || r.details) && (
                        <p className="text-sm text-[var(--gray-600)] bg-[var(--gray-50)] border border-[var(--gray-100)] rounded-xl p-4 whitespace-pre-wrap">
                          {r.message || r.details}
                        </p>
                      )}

                      {/* Action bar */}
                      <div className="flex flex-wrap gap-2">
                        <ActionButton icon="copy" onClick={() => copy(r.phone, "Phone number")}>Copy phone</ActionButton>
                        <ActionButton icon="copy" onClick={() => copy(`${title} — ${r.phone} — ${r.city}`, "Contact details")}>Copy contact</ActionButton>
                        {isSeekers && typeof r.cvPath === "string" && (
                          <ActionButton icon="file" tone="blue" href={r.cvPath} external>Download CV</ActionButton>
                        )}
                        {user.role === "admin" && (
                          <span className="sm:ml-auto">
                            <ActionButton icon="trash" tone="red" onClick={() => remove(r)}>Delete</ActionButton>
                          </span>
                        )}
                      </div>

                      {/* Status stepper */}
                      <div>
                        <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--gray-400)] mb-2">Move to stage</span>
                        <div className="flex flex-wrap gap-2">
                          {STATUSES[kind].map((s) => {
                            const active = r.status === s;
                            return (
                              <button
                                key={s}
                                onClick={() => !active && patch(r.id, { status: s })}
                                aria-pressed={active}
                                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold capitalize transition-all active:scale-95 ${
                                  active ? "bg-navy text-white shadow-md shadow-navy/20" : "bg-[var(--gray-50)] border border-[var(--gray-200)] text-[var(--gray-600)] hover:border-orange hover:text-navy"
                                }`}
                              >
                                <span className={`w-2 h-2 rounded-full ${statusDot(s)}`} />
                                {s.replace("-", " ")}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <NotesEditor key={`${r.id}-${r.notes ?? ""}`} initial={r.notes ?? ""} onSave={(notes) => patch(r.id, { notes })} />
                    </div>
                  )}
                </article>
              );
            })}
          </>
        )}
      </div>
    </>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-[var(--gray-400)]">{label}</dt>
      <dd className="font-semibold text-navy break-words">{children}</dd>
    </div>
  );
}

function NotesEditor({ initial, onSave }: { initial: string; onSave: (notes: string) => void }) {
  const [value, setValue] = useState(initial);
  const dirty = value !== initial;
  return (
    <div>
      <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--gray-400)] mb-2">Internal notes · never shown publicly</span>
      <textarea value={value} onChange={(e) => setValue(e.target.value)} rows={3} placeholder="Add a note for your team..." className={inputCls} />
      {dirty && (
        <div className="flex gap-2 mt-2 admin-fade">
          <button onClick={() => onSave(value)} className={`${btnPrimary} ${btnSm}`}>
            <AIcon name="check" className="w-4 h-4" /> Save notes
          </button>
          <button onClick={() => setValue(initial)} className={`${btnGhost} ${btnSm}`}>
            Discard
          </button>
        </div>
      )}
    </div>
  );
}

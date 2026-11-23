"use client";

import { useEffect, useState } from "react";
import {
  AIcon,
  ActionButton,
  Avatar,
  Card,
  Field,
  PageHeader,
  Skeleton,
  api,
  btnGhost,
  btnPrimary,
  formatDate,
  inputCls,
  timeAgo,
  useAdminUser,
  useFeedback,
} from "../../_components/ui";

interface TeamUser {
  id: string;
  name: string;
  username: string;
  role: "admin" | "staff";
  active: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

export default function UsersPage() {
  const me = useAdminUser();
  const [users, setUsers] = useState<TeamUser[]>([]);
  const [adding, setAdding] = useState(false);
  const { ok, fail, confirm, prompt } = useFeedback();
  const [loaded, setLoaded] = useState(false);

  const [reloadKey, setReloadKey] = useState(0);
  const load = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    if (me.role !== "admin") return;
    let cancelled = false;
    api<TeamUser[]>("/api/admin/users")
      .then((data) => !cancelled && (setUsers(data), setLoaded(true)))
      .catch((e) => !cancelled && fail(e instanceof Error ? e.message : "Failed to load"));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me.role, reloadKey]);

  if (me.role !== "admin") return <p className="text-[var(--gray-500)]">You do not have access to this page.</p>;

  async function patch(u: TeamUser, body: Record<string, unknown>, msg: string) {
    try {
      await api(`/api/admin/users/${u.id}`, { method: "PATCH", body: JSON.stringify(body) });
      ok(msg);
      load();
    } catch (e) {
      fail(e instanceof Error ? e.message : "Update failed");
    }
  }

  async function remove(u: TeamUser) {
    const yes = await confirm({
      title: `Delete ${u.name}?`,
      message: "They will lose access immediately. This cannot be undone.",
      confirmLabel: "Delete user",
      danger: true,
    });
    if (!yes) return;
    try {
      await api(`/api/admin/users/${u.id}`, { method: "DELETE" });
      ok("User deleted");
      load();
    } catch (e) {
      fail(e instanceof Error ? e.message : "Delete failed");
    }
  }

  async function resetPassword(u: TeamUser) {
    const pw = await prompt({
      title: `Reset password for ${u.name}`,
      message: "They will be signed out everywhere. Share the new password securely.",
      label: "New password (min 8 characters)",
      inputType: "password",
      minLength: 8,
      confirmLabel: "Reset password",
    });
    if (pw) await patch(u, { password: pw }, "Password reset. They have been signed out everywhere.");
  }

  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    try {
      await api("/api/admin/users", {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(fd.entries())),
      });
      ok("User created");
      form.reset();
      setAdding(false);
      load();
    } catch (err) {
      fail(err instanceof Error ? err.message : "Could not create user");
    }
  }

  return (
    <>
      <PageHeader
        icon="shield"
        title="Team & Access"
        subtitle="Admins can do everything. Staff can view and update applications, but cannot delete data, edit the site, or manage users."
        actions={
          <button onClick={() => setAdding(!adding)} className={adding ? btnGhost : btnPrimary}>
            <AIcon name={adding ? "close" : "plus"} className="w-4 h-4" />
            {adding ? "Cancel" : "Add team member"}
          </button>
        }
      />
      <div className="space-y-4">
        {adding && (
          <Card title="New team member">
            <form onSubmit={add} className="grid sm:grid-cols-2 gap-4">
              <Field label="Full name">
                <input name="name" required className={inputCls} />
              </Field>
              <Field label="Username" hint="3-32 letters, numbers, dots, dashes or underscores">
                <input name="username" required minLength={3} maxLength={32} autoCapitalize="none" className={inputCls} />
              </Field>
              <Field label="Temporary password" hint="At least 8 characters. Share it securely.">
                <input name="password" type="password" required minLength={8} autoComplete="new-password" className={inputCls} />
              </Field>
              <Field label="Role">
                <select name="role" defaultValue="staff" className={inputCls}>
                  <option value="staff">Staff — manage applications</option>
                  <option value="admin">Admin — full access</option>
                </select>
              </Field>
              <div className="sm:col-span-2">
                <button type="submit" className={btnPrimary}>
                  <AIcon name="check" className="w-4 h-4" /> Create user
                </button>
              </div>
            </form>
          </Card>
        )}

        {!loaded ? (
          <div className="space-y-3">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
        ) : (
          <div className="grid gap-4">
            {users.map((u) => {
              const self = u.id === me.id;
              return (
                <article
                  key={u.id}
                  className={`bg-white rounded-2xl border border-[var(--gray-100)] p-5 flex flex-col lg:flex-row lg:items-center gap-4 shadow-sm hover:shadow-md transition-shadow ${!u.active ? "opacity-70" : ""}`}
                >
                  <Avatar name={u.name} size={52} />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-navy">{u.name}</span>
                      {self && <span className="text-[11px] font-semibold bg-orange/15 text-orange-dark px-2 py-0.5 rounded-full">You</span>}
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${u.role === "admin" ? "bg-navy text-white" : "bg-sky-50 text-sky-700"}`}>
                        {u.role === "admin" ? "Admin" : "Staff"}
                      </span>
                      {!u.active && <span className="text-[11px] font-semibold bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">Disabled</span>}
                    </div>
                    <div className="text-sm text-[var(--gray-500)] truncate">@{u.username}</div>
                    <div className="text-xs text-[var(--gray-400)] mt-0.5" title={u.lastLoginAt ? formatDate(u.lastLoginAt) : undefined}>
                      {u.lastLoginAt ? `Last sign-in ${timeAgo(u.lastLoginAt)}` : "Never signed in"}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={u.role}
                      disabled={self}
                      onChange={(e) => patch(u, { role: e.target.value }, "Role updated")}
                      className={`${inputCls} !w-28 !py-2 disabled:opacity-60`}
                      aria-label="Role"
                    >
                      <option value="admin">Admin</option>
                      <option value="staff">Staff</option>
                    </select>
                    <ActionButton icon="key" tone="blue" onClick={() => resetPassword(u)}>Reset password</ActionButton>
                    {!self && (
                      <>
                        <ActionButton
                          icon="power"
                          tone={u.active ? "orange" : "green"}
                          onClick={() => patch(u, { active: !u.active }, u.active ? "User disabled" : "User enabled")}
                        >
                          {u.active ? "Disable" : "Enable"}
                        </ActionButton>
                        <ActionButton icon="trash" tone="red" onClick={() => remove(u)}>Delete</ActionButton>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

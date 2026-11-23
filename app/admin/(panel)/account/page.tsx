"use client";

import { AIcon, Avatar, Card, Field, PageHeader, api, btnPrimary, inputCls, useAdminUser, useFlash } from "../../_components/ui";

export default function AccountPage() {
  const user = useAdminUser();
  const { ok, fail } = useFlash();

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    if (fd.get("newPassword") !== fd.get("confirm")) {
      fail("New passwords do not match");
      return;
    }
    try {
      await api("/api/admin/account/password", {
        method: "POST",
        body: JSON.stringify({ currentPassword: fd.get("currentPassword"), newPassword: fd.get("newPassword") }),
      });
      ok("Password changed. Other devices have been signed out.");
      form.reset();
    } catch (err) {
      fail(err instanceof Error ? err.message : "Could not change password");
    }
  }

  return (
    <>
      <PageHeader icon="user" title="My Account" subtitle="Your profile and sign-in security" />
      <div className="space-y-4 max-w-xl">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy to-navy-dark text-white p-6 flex items-center gap-4 shadow-xl shadow-navy/20">
          <div className="absolute inset-0 admin-grid-bg" />
          <div className="relative"><Avatar name={user.name} size={64} /></div>
          <div className="relative min-w-0">
            <div className="text-xl font-extrabold truncate">{user.name}</div>
            <div className="text-white/60 text-sm">@{user.username}</div>
            <span className="inline-block mt-2 text-xs font-bold uppercase tracking-wider bg-orange text-navy-dark px-2.5 py-1 rounded-full">{user.role}</span>
          </div>
        </section>
        <Card title="Change password" description="Other devices will be signed out.">
          <form onSubmit={submit} className="space-y-4">
            <Field label="Current password">
              <input name="currentPassword" type="password" required autoComplete="current-password" className={inputCls} />
            </Field>
            <Field label="New password" hint="At least 8 characters">
              <input name="newPassword" type="password" required minLength={8} autoComplete="new-password" className={inputCls} />
            </Field>
            <Field label="Confirm new password">
              <input name="confirm" type="password" required minLength={8} autoComplete="new-password" className={inputCls} />
            </Field>
            <button type="submit" className={btnPrimary}>
              <AIcon name="key" className="w-4 h-4" /> Update password
            </button>
          </form>
        </Card>
      </div>
    </>
  );
}

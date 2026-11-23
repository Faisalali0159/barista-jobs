"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert, Field, api, btnPrimary, inputCls } from "../_components/ui";

export default function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    try {
      await api("/api/admin/auth/login", {
        method: "POST",
        body: JSON.stringify({ username: fd.get("username"), password: fd.get("password") }),
      });
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed");
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-navy via-navy-light to-navy-dark flex items-center justify-center px-4">
      <div className="absolute inset-0 admin-grid-bg" />
      <div className="absolute -top-32 -left-24 w-96 h-96 rounded-full bg-orange/30 blur-3xl admin-float" />
      <div className="absolute -bottom-32 -right-24 w-96 h-96 rounded-full bg-sky-400/20 blur-3xl admin-float [animation-delay:-3s]" />
      <div className="relative w-full max-w-sm bg-white/95 backdrop-blur rounded-3xl shadow-2xl shadow-black/30 p-8 admin-pop">
        <div className="flex flex-col items-center mb-7">
          <span className="grid place-items-center w-16 h-16 rounded-2xl bg-navy shadow-lg shadow-navy/30 mb-4">
            <Image src="/logo.png" alt="Barista Job's" width={44} height={44} className="w-11 h-11" />
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy">Welcome back</h1>
          <p className="text-sm text-[var(--gray-500)]">Sign in to the Barista Job&apos;s control center</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          {error && <Alert kind="error">{error}</Alert>}
          <Field label="Username">
            <input name="username" required autoCapitalize="none" autoComplete="username" className={inputCls} />
          </Field>
          <Field label="Password">
            <input name="password" type="password" required autoComplete="current-password" className={inputCls} />
          </Field>
          <button type="submit" disabled={busy} className={`${btnPrimary} w-full !py-3`}>
            {busy ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}

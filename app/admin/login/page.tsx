"use client";

import { FormEvent, Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SALES_DECISIONS } from "@/lib/admin/sellbird";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "Login failed.");
        return;
      }
      const next = params.get("next") || "/admin";
      router.replace(next.startsWith("/admin") ? next : "/admin");
      router.refresh();
    } catch {
      setError("Network error.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm space-y-4 rounded-2xl border border-[var(--hairline)] bg-white p-6 shadow-sm"
      >
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-primary">
            Owner only
          </p>
          <h1 className="mt-1 text-xl font-bold tracking-[-0.03em]">{SALES_DECISIONS.brand}</h1>
          <p className="mt-1 text-sm text-brand-muted">
            Internal panel — not shown on the public website.
          </p>
        </div>
        <label className="block text-xs font-semibold text-brand-muted">
          Password
          <input
            type="password"
            autoComplete="current-password"
            className="mt-1 w-full rounded-lg border border-[var(--hairline)] px-3 py-2 text-sm"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-lg bg-brand-primary py-2.5 text-sm font-semibold text-white"
        >
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-brand-muted">Loading…</p>}>
      <LoginForm />
    </Suspense>
  );
}

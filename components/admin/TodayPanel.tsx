"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AdminApiError, sellbirdApi } from "@/lib/admin/client-api";
import { SALES_DECISIONS } from "@/lib/admin/sellbird";
import type { AgentReport, SetupStatus, TodayItem, TodayResponse } from "@/lib/admin/types";

const TAB_HREF: Record<string, string> = {
  outbox: "/admin/sales/outbound",
  settings: "/admin/sales/setup",
  controls: "/admin/sales/setup",
  company: "/admin/sales/setup",
  signals: "/admin/sales/outbound",
  discover: "/admin/sales/outbound",
};

function toneClass(tone: string) {
  if (tone === "bad") return "border-red-200 bg-red-50";
  if (tone === "warn" || tone === "waiting") return "border-amber-200 bg-amber-50";
  if (tone === "good") return "border-emerald-200 bg-emerald-50";
  return "border-[var(--hairline)] bg-white";
}

export default function TodayPanel() {
  const [today, setToday] = useState<TodayResponse | null>(null);
  const [report, setReport] = useState<AgentReport | null>(null);
  const [setup, setSetup] = useState<SetupStatus | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setError("");
    try {
      const [t, r, s] = await Promise.all([
        sellbirdApi<TodayResponse>("/api/today"),
        sellbirdApi<AgentReport>("/api/agent/report"),
        sellbirdApi<SetupStatus>("/api/setup-status"),
      ]);
      setToday(t);
      setReport(r);
      setSetup(s);
    } catch (e) {
      setError(e instanceof AdminApiError ? e.message : "Could not load Today.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const items: TodayItem[] = today?.items || [];
  const stats = today?.stats || {};
  const day = report?.day || {};

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-[-0.03em]">Today</h2>
          <p className="mt-1 text-sm text-brand-muted">
            Owner queue for {SALES_DECISIONS.brand} — approvals and blockers.
          </p>
        </div>
        <button
          type="button"
          onClick={refresh}
          className="rounded-lg border border-[var(--hairline)] bg-white px-3 py-1.5 text-sm font-semibold"
        >
          Refresh
        </button>
      </div>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm">
          <p className="font-semibold text-amber-900">Sales engine unreachable</p>
          <p className="mt-1 text-amber-800">{error}</p>
          <p className="mt-2 text-amber-700">
            Start Sellbird on this machine (`scripts\start-ui.ps1` in Smart-AI-Sales) and set{" "}
            <code className="font-mono text-xs">SELLBIRD_API_URL</code> +{" "}
            <code className="font-mono text-xs">SELLBIRD_DASHBOARD_TOKEN</code> for local admin.
          </p>
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          ["Pending", day.pending ?? stats.outbox_pending ?? "—"],
          ["Written", day.written ?? "—"],
          ["Sent", day.sent ?? "—"],
          ["Prospects", stats.prospects ?? "—"],
          ["Companies", stats.companies ?? "—"],
          ["Setup", setup?.percent != null ? `${setup.percent}%` : "—"],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-[var(--hairline)] bg-white p-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-brand-dim">{label}</p>
            <p className="mt-1 font-mono text-2xl font-bold">{value as string | number}</p>
          </div>
        ))}
      </div>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base font-semibold">Needs you</h3>
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-brand-muted">
            {report?.engine_running ? "Engine running" : "Engine idle"}
          </span>
          {report?.chip ? (
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-brand-muted">
              Agent: {report.chip}
            </span>
          ) : null}
        </div>

        {loading && !today ? <p className="text-sm text-brand-muted">Loading…</p> : null}
        {!loading && !error && items.length === 0 ? (
          <div className="rounded-xl border border-[var(--hairline)] bg-white p-4 text-sm text-brand-muted">
            Nothing waiting.
          </div>
        ) : null}

        {items.map((item) => (
          <article
            key={item.key}
            className={`rounded-xl border p-4 ${toneClass(item.tone)}`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-brand-dim">
                  {item.tone}
                </p>
                <h4 className="mt-1 font-semibold">{item.title}</h4>
                {item.detail ? (
                  <p className="mt-1 text-sm text-brand-muted">{item.detail}</p>
                ) : null}
              </div>
              {item.tab && TAB_HREF[item.tab] ? (
                <Link
                  href={TAB_HREF[item.tab]}
                  className="rounded-lg bg-brand-primary px-3 py-1.5 text-sm font-semibold text-white"
                >
                  {item.action || "Open"}
                </Link>
              ) : null}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

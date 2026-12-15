"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminApiError, sellbirdApi } from "@/lib/admin/client-api";

interface FunnelStep {
  key: string;
  label: string;
  n: number;
}

interface CampaignRow {
  id: string;
  name: string;
  people: number;
  sent: number;
  replies: number;
}

interface NumbersPayload {
  funnel?: FunnelStep[];
  by_campaign?: CampaignRow[];
  range?: number;
  error?: string;
}

export default function NumbersPanel() {
  const [data, setData] = useState<NumbersPayload | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const tz = -new Date().getTimezoneOffset();

  const refresh = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const payload = await sellbirdApi<NumbersPayload>(`/api/numbers?days=30&tz=${tz}`);
      if (payload.error) throw new AdminApiError(500, payload.error);
      setData(payload);
    } catch (e) {
      setError(e instanceof AdminApiError ? e.message : "Could not load numbers.");
    } finally {
      setLoading(false);
    }
  }, [tz]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const funnel = data?.funnel || [];
  const max = Math.max(1, ...funnel.map((f) => f.n));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-[-0.03em]">Numbers</h2>
          <p className="mt-1 text-sm text-brand-muted">
            Last {data?.range ?? 30} days — funnel and campaigns.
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
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          {error}
        </div>
      ) : null}
      {loading ? <p className="text-sm text-brand-muted">Loading…</p> : null}

      {!loading && funnel.length > 0 ? (
        <section className="rounded-xl border border-[var(--hairline)] bg-white p-4">
          <h3 className="text-sm font-semibold">Funnel</h3>
          <div className="mt-4 space-y-3">
            {funnel.map((step) => (
              <div key={step.key}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>{step.label}</span>
                  <span className="font-mono font-semibold">{step.n}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-brand-primary"
                    style={{ width: `${Math.max(4, (step.n / max) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {!loading && (data?.by_campaign?.length || 0) > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-[var(--hairline)] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--hairline)] text-xs uppercase tracking-wide text-brand-dim">
              <tr>
                <th className="px-3 py-2 font-bold">Campaign</th>
                <th className="px-3 py-2 font-bold">People</th>
                <th className="px-3 py-2 font-bold">Sent</th>
                <th className="px-3 py-2 font-bold">Replies</th>
              </tr>
            </thead>
            <tbody>
              {(data?.by_campaign || []).map((c) => (
                <tr key={c.id} className="border-b border-[var(--hairline)] last:border-0">
                  <td className="px-3 py-2 font-medium">{c.name}</td>
                  <td className="px-3 py-2 font-mono">{c.people}</td>
                  <td className="px-3 py-2 font-mono">{c.sent}</td>
                  <td className="px-3 py-2 font-mono">{c.replies}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {!loading && !error && funnel.length === 0 && !(data?.by_campaign?.length) ? (
        <div className="rounded-xl border border-[var(--hairline)] bg-white p-4 text-sm text-brand-muted">
          No numbers yet for this range.
        </div>
      ) : null}
    </div>
  );
}

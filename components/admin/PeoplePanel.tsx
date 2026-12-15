"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminApiError, sellbirdApi } from "@/lib/admin/client-api";

type Tab = "people" | "companies";

interface Prospect {
  id: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  title?: string;
  company?: string;
  status?: string;
  stage?: string;
  email_status?: string;
  score?: number;
  created_at?: string;
}

interface Company {
  id: string;
  name?: string;
  domain?: string;
  industry?: string;
  contact_count?: number;
  fit?: number;
  register_status?: string;
  register_why?: string;
}

export default function PeoplePanel() {
  const [tab, setTab] = useState<Tab>("people");
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const [p, c] = await Promise.all([
        sellbirdApi<Prospect[]>("/api/prospects"),
        sellbirdApi<Company[]>("/api/companies"),
      ]);
      setProspects(Array.isArray(p) ? p : []);
      setCompanies(Array.isArray(c) ? c : []);
    } catch (e) {
      setError(e instanceof AdminApiError ? e.message : "Could not load people.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const filteredPeople = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return prospects;
    return prospects.filter((p) =>
      [p.first_name, p.last_name, p.email, p.company, p.title, p.status, p.stage]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }, [prospects, q]);

  const filteredCompanies = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return companies;
    return companies.filter((c) =>
      [c.name, c.domain, c.industry, c.register_status]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }, [companies, q]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-[-0.03em]">People</h2>
          <p className="mt-1 text-sm text-brand-muted">
            Prospects and company register from the local Sellbird database.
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

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["people", `People (${prospects.length})`],
            ["companies", `Companies (${companies.length})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={
              tab === id
                ? "rounded-lg bg-brand-primary/10 px-3 py-1.5 text-sm font-semibold text-brand-primary"
                : "rounded-lg px-3 py-1.5 text-sm font-medium text-brand-muted hover:bg-muted"
            }
          >
            {label}
          </button>
        ))}
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Filter…"
          className="ml-auto min-w-[12rem] flex-1 rounded-lg border border-[var(--hairline)] px-3 py-1.5 text-sm sm:max-w-xs"
        />
      </div>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          {error}
        </div>
      ) : null}
      {loading ? <p className="text-sm text-brand-muted">Loading…</p> : null}

      {!loading && tab === "people" ? (
        <div className="overflow-x-auto rounded-xl border border-[var(--hairline)] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--hairline)] text-xs uppercase tracking-wide text-brand-dim">
              <tr>
                <th className="px-3 py-2 font-bold">Name</th>
                <th className="px-3 py-2 font-bold">Email</th>
                <th className="px-3 py-2 font-bold">Company</th>
                <th className="px-3 py-2 font-bold">Stage</th>
                <th className="px-3 py-2 font-bold">Email status</th>
                <th className="px-3 py-2 font-bold">Score</th>
              </tr>
            </thead>
            <tbody>
              {filteredPeople.map((p) => (
                <tr key={p.id} className="border-b border-[var(--hairline)] last:border-0">
                  <td className="px-3 py-2 font-medium">
                    {[p.first_name, p.last_name].filter(Boolean).join(" ") || "—"}
                    {p.title ? (
                      <span className="mt-0.5 block text-xs font-normal text-brand-muted">
                        {p.title}
                      </span>
                    ) : null}
                  </td>
                  <td className="px-3 py-2 font-mono text-xs">{p.email || "—"}</td>
                  <td className="px-3 py-2">{p.company || "—"}</td>
                  <td className="px-3 py-2">{p.stage || p.status || "—"}</td>
                  <td className="px-3 py-2">{p.email_status || "—"}</td>
                  <td className="px-3 py-2 font-mono">{p.score ?? "—"}</td>
                </tr>
              ))}
              {filteredPeople.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-brand-muted">
                    No people match.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      ) : null}

      {!loading && tab === "companies" ? (
        <div className="overflow-x-auto rounded-xl border border-[var(--hairline)] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--hairline)] text-xs uppercase tracking-wide text-brand-dim">
              <tr>
                <th className="px-3 py-2 font-bold">Company</th>
                <th className="px-3 py-2 font-bold">Domain</th>
                <th className="px-3 py-2 font-bold">Contacts</th>
                <th className="px-3 py-2 font-bold">Fit</th>
                <th className="px-3 py-2 font-bold">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredCompanies.map((c) => (
                <tr key={c.id} className="border-b border-[var(--hairline)] last:border-0">
                  <td className="px-3 py-2 font-medium">
                    {c.name || "—"}
                    {c.industry ? (
                      <span className="mt-0.5 block text-xs font-normal text-brand-muted">
                        {c.industry}
                      </span>
                    ) : null}
                  </td>
                  <td className="px-3 py-2 font-mono text-xs">{c.domain || "—"}</td>
                  <td className="px-3 py-2 font-mono">{c.contact_count ?? "—"}</td>
                  <td className="px-3 py-2 font-mono">{c.fit ?? "—"}</td>
                  <td className="px-3 py-2">
                    {c.register_status || "—"}
                    {c.register_why ? (
                      <span className="mt-0.5 block text-xs text-brand-muted">{c.register_why}</span>
                    ) : null}
                  </td>
                </tr>
              ))}
              {filteredCompanies.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-6 text-center text-brand-muted">
                    No companies match.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}

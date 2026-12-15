"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminApiError, sellbirdApi } from "@/lib/admin/client-api";

type Tab = "replies" | "leads";

interface Conversation {
  id: string;
  first_name?: string;
  last_name?: string;
  company?: string;
  prospect_email?: string;
  status?: string;
  intent?: string;
  updated_at?: string;
  draft?: { subject?: string; body?: string } | null;
}

interface Lead {
  id: string;
  name?: string;
  email?: string;
  company?: string;
  status?: string;
  source?: string;
  created_at?: string;
  message?: string;
  body?: string;
}

export default function InboundPanel() {
  const [tab, setTab] = useState<Tab>("replies");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const [convos, leadPayload] = await Promise.all([
        sellbirdApi<Conversation[]>("/api/conversations?awaiting=1"),
        sellbirdApi<{ leads?: Lead[] } | Lead[]>("/api/leads"),
      ]);
      setConversations(Array.isArray(convos) ? convos : []);
      const list = Array.isArray(leadPayload)
        ? leadPayload
        : Array.isArray(leadPayload?.leads)
          ? leadPayload.leads
          : [];
      setLeads(list);
    } catch (e) {
      setError(e instanceof AdminApiError ? e.message : "Could not load inbound.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-[-0.03em]">Inbound</h2>
          <p className="mt-1 text-sm text-brand-muted">
            Replies and leads that came to you — drafts still wait in Outbound for approval.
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

      <div className="flex gap-2">
        {(
          [
            ["replies", `Replies (${conversations.length})`],
            ["leads", `Leads (${leads.length})`],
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
      </div>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          {error}
        </div>
      ) : null}
      {loading ? <p className="text-sm text-brand-muted">Loading…</p> : null}

      {!loading && tab === "replies" ? (
        <div className="space-y-3">
          {conversations.length === 0 ? (
            <div className="rounded-xl border border-[var(--hairline)] bg-white p-4 text-sm text-brand-muted">
              No conversations yet.
            </div>
          ) : null}
          {conversations.map((c) => (
            <article
              key={c.id}
              className="rounded-xl border border-[var(--hairline)] bg-white p-4"
            >
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <h3 className="font-semibold">
                    {[c.first_name, c.last_name].filter(Boolean).join(" ") ||
                      c.prospect_email ||
                      "Unknown"}
                  </h3>
                  <p className="text-sm text-brand-muted">
                    {c.company || "—"} · {c.status || "—"}
                    {c.intent ? ` · ${c.intent}` : ""}
                  </p>
                </div>
                <span className="font-mono text-xs text-brand-dim">{c.updated_at || ""}</span>
              </div>
              {c.draft ? (
                <div className="mt-3 rounded-lg bg-muted/60 p-3">
                  <p className="text-xs font-bold uppercase tracking-wide text-brand-dim">
                    Draft reply waiting
                  </p>
                  <p className="mt-1 text-sm font-medium">{c.draft.subject}</p>
                  <pre className="mt-1 max-h-40 overflow-auto whitespace-pre-wrap font-mono text-xs">
                    {c.draft.body}
                  </pre>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      ) : null}

      {!loading && tab === "leads" ? (
        <div className="space-y-3">
          {leads.length === 0 ? (
            <div className="rounded-xl border border-[var(--hairline)] bg-white p-4 text-sm text-brand-muted">
              No inbound leads yet.
            </div>
          ) : null}
          {leads.map((l) => (
            <article
              key={l.id}
              className="rounded-xl border border-[var(--hairline)] bg-white p-4"
            >
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <h3 className="font-semibold">{l.name || l.email || "Lead"}</h3>
                  <p className="text-sm text-brand-muted">
                    {l.email || "—"} · {l.company || "—"} · {l.status || l.source || "—"}
                  </p>
                </div>
                <span className="font-mono text-xs text-brand-dim">{l.created_at || ""}</span>
              </div>
              {(l.message || l.body) && (
                <p className="mt-2 text-sm text-brand-muted">{l.message || l.body}</p>
              )}
            </article>
          ))}
        </div>
      ) : null}
    </div>
  );
}

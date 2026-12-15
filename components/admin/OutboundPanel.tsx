"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { AdminApiError, sellbirdApi } from "@/lib/admin/client-api";
import { SALES_DECISIONS } from "@/lib/admin/sellbird";
import type { OutboxItem, OutboxResponse, SendingMode } from "@/lib/admin/types";

function personLabel(item: OutboxItem) {
  const name = [item.first_name, item.last_name].filter(Boolean).join(" ");
  if (name && item.company) return `${name} · ${item.company}`;
  return name || item.company || item.to_email || "Unknown";
}

export default function OutboundPanel() {
  const [data, setData] = useState<OutboxResponse | null>(null);
  const [mode, setMode] = useState<SendingMode | null>(null);
  const [index, setIndex] = useState(0);
  const [editing, setEditing] = useState(false);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setError("");
    try {
      const [outbox, sending] = await Promise.all([
        sellbirdApi<OutboxResponse>("/api/outbox"),
        sellbirdApi<SendingMode>("/api/sending-mode"),
      ]);
      setData(outbox);
      setMode(sending);
    } catch (e) {
      setError(e instanceof AdminApiError ? e.message : "Could not load Outbound.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const pending = data?.pending || [];
  const current = pending[index] || null;
  const total = Math.max(pending.length, Number(data?.pending_total) || 0);

  useEffect(() => {
    if (!current) return;
    setSubject(current.subject || "");
    setBody(current.body || "");
    setEditing(false);
  }, [current?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (index >= pending.length) setIndex(Math.max(0, pending.length - 1));
  }, [pending.length, index]);

  async function act(action: "approve" | "reject") {
    if (!current) return;
    setBusy(true);
    setMessage("");
    try {
      await sellbirdApi(`/api/outbox/${encodeURIComponent(current.id)}/${action}`, {
        method: "POST",
      });
      setMessage(action === "approve" ? "Approved." : "Rejected.");
      await refresh();
    } catch (e) {
      setMessage(e instanceof AdminApiError ? e.message : "Action failed.");
    } finally {
      setBusy(false);
    }
  }

  async function saveEdit(e: FormEvent) {
    e.preventDefault();
    if (!current) return;
    setBusy(true);
    try {
      await sellbirdApi(`/api/outbox/${encodeURIComponent(current.id)}/edit`, {
        method: "POST",
        body: JSON.stringify({ subject, body }),
      });
      setMessage("Draft saved (still pending review).");
      setEditing(false);
      await refresh();
    } catch (err) {
      setMessage(err instanceof AdminApiError ? err.message : "Edit failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-[-0.03em]">Outbound</h2>
          <p className="mt-1 text-sm text-brand-muted">
            Review drafts before SMTP send ({SALES_DECISIONS.mailbox}). Policy:{" "}
            <strong>{SALES_DECISIONS.sendPolicy}</strong>.
          </p>
        </div>
        <button
          type="button"
          onClick={refresh}
          disabled={busy}
          className="rounded-lg border border-[var(--hairline)] bg-white px-3 py-1.5 text-sm font-semibold"
        >
          Refresh
        </button>
      </div>

      <div className="flex flex-wrap gap-2 text-xs font-semibold">
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-800">
          {mode?.mode === "approval" ? "Approval required" : mode?.mode || "mode ?"}
        </span>
        <span className="rounded-full bg-muted px-2.5 py-1 text-brand-muted">
          Provider: {mode?.provider || "—"}
        </span>
        <span className="rounded-full bg-brand-primary/10 px-2.5 py-1 text-brand-primary">
          Pending {total}
        </span>
      </div>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          {error}
        </div>
      ) : null}
      {message ? <p className="text-sm font-semibold text-brand-primary">{message}</p> : null}
      {loading && !data ? <p className="text-sm text-brand-muted">Loading…</p> : null}

      {!loading && pending.length === 0 && !error ? (
        <div className="rounded-xl border border-[var(--hairline)] bg-white p-4 text-sm text-brand-muted">
          Nothing to review.
        </div>
      ) : null}

      {current ? (
        <section className="rounded-xl border border-[var(--hairline)] bg-white p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-brand-dim">
                Draft {index + 1} of {pending.length}
              </p>
              <h3 className="mt-1 text-lg font-semibold">{personLabel(current)}</h3>
              <p className="font-mono text-sm text-brand-muted">
                {current.to_email} · step {current.step ?? "—"}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                className="text-sm font-medium text-brand-muted"
                disabled={busy || index <= 0}
                onClick={() => setIndex((i) => Math.max(0, i - 1))}
              >
                Prev
              </button>
              <button
                type="button"
                className="text-sm font-medium text-brand-muted"
                disabled={busy || index >= pending.length - 1}
                onClick={() => setIndex((i) => Math.min(pending.length - 1, i + 1))}
              >
                Next
              </button>
            </div>
          </div>

          {editing ? (
            <form onSubmit={saveEdit} className="mt-4 space-y-3">
              <input
                className="w-full rounded-lg border border-[var(--hairline)] px-3 py-2 text-sm"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                disabled={current.kind === "reply" || busy}
              />
              <textarea
                className="min-h-48 w-full rounded-lg border border-[var(--hairline)] px-3 py-2 font-mono text-sm"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                disabled={busy}
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-lg bg-brand-primary px-3 py-1.5 text-sm font-semibold text-white"
                >
                  Save
                </button>
                <button
                  type="button"
                  disabled={busy}
                  className="rounded-lg border border-[var(--hairline)] px-3 py-1.5 text-sm"
                  onClick={() => setEditing(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <h4 className="mt-4 font-semibold">{current.subject}</h4>
              <pre className="mt-2 max-h-80 overflow-auto whitespace-pre-wrap rounded-lg bg-muted/60 p-3 font-mono text-xs leading-relaxed">
                {current.body}
              </pre>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => act("approve")}
                  className="rounded-lg bg-brand-primary px-3 py-1.5 text-sm font-semibold text-white"
                >
                  Approve
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setEditing(true)}
                  className="rounded-lg border border-[var(--hairline)] px-3 py-1.5 text-sm font-semibold"
                >
                  Edit
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => act("reject")}
                  className="rounded-lg bg-red-50 px-3 py-1.5 text-sm font-semibold text-red-700"
                >
                  Reject
                </button>
              </div>
            </>
          )}
        </section>
      ) : null}
    </div>
  );
}

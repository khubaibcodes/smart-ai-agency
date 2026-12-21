"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { AdminApiError, sellbirdApi } from "@/lib/admin/client-api";
import { SALES_DECISIONS } from "@/lib/admin/sellbird";

interface SettingsEnv {
  smtp_host?: string;
  smtp_port?: string;
  smtp_username?: string;
  smtp_password_set?: boolean;
}

interface EngineStatus {
  running?: boolean;
  pid?: number | null;
  sending_paused?: string;
}

export default function SetupPanel() {
  const [host, setHost] = useState<string>(SALES_DECISIONS.smtpHostHint);
  const [port, setPort] = useState<string>("465");
  const [username, setUsername] = useState<string>(SALES_DECISIONS.mailbox);
  const [password, setPassword] = useState("");
  const [passwordSet, setPasswordSet] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [engine, setEngine] = useState<EngineStatus | null>(null);
  const [logs, setLogs] = useState<string[]>([]);

  const load = useCallback(async () => {
    setError("");
    try {
      const [env, status, logPayload] = await Promise.all([
        sellbirdApi<SettingsEnv>("/api/settings"),
        sellbirdApi<EngineStatus>("/api/sellbird/status"),
        sellbirdApi<{ lines?: string[] }>("/api/sellbird/logs"),
      ]);
      if (env.smtp_host) setHost(env.smtp_host);
      if (env.smtp_port) setPort(String(env.smtp_port));
      if (env.smtp_username) setUsername(env.smtp_username);
      setPasswordSet(!!env.smtp_password_set);
      setEngine(status);
      setLogs(Array.isArray(logPayload.lines) ? logPayload.lines.slice(-40) : []);
    } catch (e) {
      setError(e instanceof AdminApiError ? e.message : "Could not load settings.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function engineAction(action: "start" | "stop") {
    setBusy(true);
    setMessage("");
    try {
      const res = await sellbirdApi<{ success?: boolean; message?: string }>(
        `/api/sellbird/${action}`,
        { method: "POST" },
      );
      setMessage(res.message || (res.success ? `Engine ${action}ed.` : `Engine ${action} failed.`));
      await load();
    } catch (e) {
      setError(e instanceof AdminApiError ? e.message : `Could not ${action} engine.`);
    } finally {
      setBusy(false);
    }
  }

  async function onSave(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const body: Record<string, string> = {
        SMTP_HOST: host.trim(),
        SMTP_PORT: port.trim(),
        SMTP_USERNAME: username.trim(),
      };
      if (password.trim()) body.SMTP_PASSWORD = password.trim();
      await sellbirdApi("/api/settings/env", {
        method: "POST",
        body: JSON.stringify(body),
      });
      setPassword("");
      setMessage("Saved to local Sellbird .env (never committed). Keep require_approval: true.");
      await load();
    } catch (err) {
      setError(err instanceof AdminApiError ? err.message : "Save failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold tracking-[-0.03em]">Setup</h2>
        <p className="mt-1 text-sm text-brand-muted">
          Website inquiries go to {SALES_DECISIONS.mailbox} via Cloudflare and Gmail. The settings below affect only the local engine.
        </p>
      </div>

      <div className="rounded-xl border border-[var(--hairline)] bg-white p-4 text-sm text-brand-muted">
        <p className="font-semibold text-[var(--brand-text)]">Mail settings</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Brand: {SALES_DECISIONS.brand}</li>
          <li>Website inbox · {SALES_DECISIONS.mailbox}</li>
          <li>Hosting: {SALES_DECISIONS.hosting} (engine on your PC)</li>
          <li>Send: {SALES_DECISIONS.sendPolicy}</li>
        </ul>
      </div>

      <form
        onSubmit={onSave}
        className="space-y-3 rounded-xl border border-[var(--hairline)] bg-white p-4"
      >
        <h3 className="font-semibold">Local SMTP settings</h3>
        <label className="block text-xs font-semibold text-brand-muted">
          Host
          <input
            className="mt-1 w-full rounded-lg border border-[var(--hairline)] px-3 py-2 text-sm"
            value={host}
            onChange={(e) => setHost(e.target.value)}
          />
        </label>
        <label className="block text-xs font-semibold text-brand-muted">
          Port
          <input
            className="mt-1 w-full rounded-lg border border-[var(--hairline)] px-3 py-2 text-sm"
            value={port}
            onChange={(e) => setPort(e.target.value)}
          />
        </label>
        <label className="block text-xs font-semibold text-brand-muted">
          Username
          <input
            className="mt-1 w-full rounded-lg border border-[var(--hairline)] px-3 py-2 text-sm"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </label>
        <label className="block text-xs font-semibold text-brand-muted">
          Password {passwordSet ? "(set)" : "(not set)"}
          <input
            type="password"
            autoComplete="new-password"
            className="mt-1 w-full rounded-lg border border-[var(--hairline)] px-3 py-2 text-sm"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={passwordSet ? "Leave blank to keep" : "Not stored in git"}
          />
        </label>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        {message ? <p className="text-sm text-emerald-700">{message}</p> : null}
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-brand-primary px-3 py-1.5 text-sm font-semibold text-white"
        >
          Save SMTP
        </button>
      </form>

      <section className="space-y-3 rounded-xl border border-[var(--hairline)] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-semibold">Engine</h3>
            <p className="text-sm text-brand-muted">
              {engine?.running
                ? `Running${engine.pid ? ` (pid ${engine.pid})` : ""}`
                : "Idle"}
              {engine?.sending_paused ? ` · sending paused` : ""}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={busy || !!engine?.running}
              onClick={() => engineAction("start")}
              className="rounded-lg bg-brand-primary px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              Start
            </button>
            <button
              type="button"
              disabled={busy || !engine?.running}
              onClick={() => engineAction("stop")}
              className="rounded-lg border border-[var(--hairline)] px-3 py-1.5 text-sm font-semibold disabled:opacity-50"
            >
              Stop
            </button>
          </div>
        </div>
        {logs.length > 0 ? (
          <pre className="max-h-48 overflow-auto rounded-lg bg-muted/70 p-3 font-mono text-[11px] leading-relaxed text-brand-muted">
            {logs.join("\n")}
          </pre>
        ) : (
          <p className="text-sm text-brand-muted">No engine log lines yet.</p>
        )}
      </section>
    </div>
  );
}

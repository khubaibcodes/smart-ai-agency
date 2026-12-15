"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminApiError, sellbirdApi } from "@/lib/admin/client-api";

interface DayRow {
  date: string;
  waiting?: number;
  scheduled?: number;
  sent?: number;
  replies?: number;
}

interface CalendarPayload {
  days?: DayRow[];
  error?: string;
}

export default function CalendarPanel() {
  const [days, setDays] = useState<DayRow[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const tz = -new Date().getTimezoneOffset();

  const refresh = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const data = await sellbirdApi<CalendarPayload>(
        `/api/calendar?days=14&tz=${tz}`,
      );
      if (data.error) throw new AdminApiError(500, data.error);
      setDays(Array.isArray(data.days) ? data.days : []);
    } catch (e) {
      setError(e instanceof AdminApiError ? e.message : "Could not load calendar.");
    } finally {
      setLoading(false);
    }
  }, [tz]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-[-0.03em]">Calendar</h2>
          <p className="mt-1 text-sm text-brand-muted">
            Next 14 local days — waiting, scheduled, sent, and replies.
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

      {!loading && !error ? (
        <div className="overflow-x-auto rounded-xl border border-[var(--hairline)] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--hairline)] text-xs uppercase tracking-wide text-brand-dim">
              <tr>
                <th className="px-3 py-2 font-bold">Day</th>
                <th className="px-3 py-2 font-bold">Waiting</th>
                <th className="px-3 py-2 font-bold">Scheduled</th>
                <th className="px-3 py-2 font-bold">Sent</th>
                <th className="px-3 py-2 font-bold">Replies</th>
              </tr>
            </thead>
            <tbody>
              {days.map((d) => (
                <tr key={d.date} className="border-b border-[var(--hairline)] last:border-0">
                  <td className="px-3 py-2 font-mono text-xs">{d.date}</td>
                  <td className="px-3 py-2 font-mono">{d.waiting ?? 0}</td>
                  <td className="px-3 py-2 font-mono">{d.scheduled ?? 0}</td>
                  <td className="px-3 py-2 font-mono">{d.sent ?? 0}</td>
                  <td className="px-3 py-2 font-mono">{d.replies ?? 0}</td>
                </tr>
              ))}
              {days.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-6 text-center text-brand-muted">
                    No calendar rows.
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

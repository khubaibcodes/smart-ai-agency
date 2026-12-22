import { client } from "./providers";
import { db, type Account } from "./server";

export async function usage(a: Account, session: string, days: number) {
  const end = Date.now(), start = end - days * 86400000;
  const booking = await db("usage", { session, start: Math.floor(start / 1000), end: Math.ceil(end / 1000) });
  const out = { start, end, booking, calls: 0, phone: 0, web: 0, ended: 0, failed: 0, durationMs: 0, missingDuration: 0, costCents: 0, missingCost: 0, complete: !!a.c.agent, connected: !!a.c.agent };
  if (!a.c.agent) return out;
  const api = client(a.c.retell), seen = new Set<string>();
  let cursor: string | undefined;
  for (let i = 0; i < 5; i++) {
    const rows = await api.call.list({
      filter_criteria: { agent: [{ agent_id: a.c.agent }], start_timestamp: { type: "range", op: "bt", value: [start, end] } },
      limit: 100, pagination_key: cursor,
    });
    for (const c of rows.items) {
      if (c.agent_id !== a.c.agent || seen.has(c.call_id) || typeof c.start_timestamp !== "number" || c.start_timestamp < start || c.start_timestamp >= end) continue;
      seen.add(c.call_id);
      out.calls++;
      if (c.call_type === "phone_call") out.phone++;
      if (c.call_type === "web_call") out.web++;
      if (c.call_status === "ended") out.ended++;
      if (c.call_status === "error" || c.call_status === "not_connected") out.failed++;
      if (typeof c.duration_ms === "number" && Number.isFinite(c.duration_ms) && c.duration_ms >= 0) out.durationMs += c.duration_ms;
      else out.missingDuration++;
      const cost = c.call_cost?.combined_cost;
      if (typeof cost === "number" && Number.isFinite(cost) && cost >= 0) out.costCents += cost;
      else out.missingCost++;
    }
    if (!rows.has_more) return out;
    if (!rows.pagination_key || rows.pagination_key === cursor) break;
    cursor = rows.pagination_key;
  }
  out.complete = false;
  return out;
}

import "server-only";
import type { CallCreateWebCallParams } from "retell-sdk/resources/call.js";
import { z } from "zod";
import { candidates, tokens } from "./calendar";
import { agentSnapshot, type Profile } from "./profile";
import { external, Problem, type Account } from "./server";

// Only server configuration can bind an enabled tenant to test resources.
// One dedicated secondary calendar and/or reviewed agent version per tenant.
const binding = z.strictObject({
  tenant: z.string().regex(/^[a-f0-9]{32}$/),
  calendar: z
    .string()
    .regex(/^[a-z0-9_-]+@group\.calendar\.google\.com$/)
    .optional(),
  browser: z
    .strictObject({
      agent: z.string().regex(/^agent_[a-zA-Z0-9_-]{1,128}$/),
      version: z.number().int().nonnegative(),
    })
    .optional(),
});
export function bindingFor(id: string) {
  const disabled = new Problem("Test access unavailable.", 403);
  try {
    const rows = z
      .array(binding)
      .parse(JSON.parse(process.env.SARA_TEST_BINDINGS || "[]"));
    const tenants = new Set<string>(),
      calendars = new Set<string>(),
      agents = new Set<string>();
    for (const row of rows) {
      if (tenants.has(row.tenant)) throw disabled;
      tenants.add(row.tenant);
      if (row.calendar) {
        if (calendars.has(row.calendar)) throw disabled;
        calendars.add(row.calendar);
      }
      if (row.browser) {
        if (agents.has(row.browser.agent)) throw disabled;
        agents.add(row.browser.agent);
      }
    }
    const match = rows.find((row) => row.tenant === id);
    if (!match) throw disabled;
    return match;
  } catch {
    throw disabled;
  }
}

// Server-only preflight. Never expose the request or use it as a bearer grant.
// Re-run authorization at issuance time even if preflight succeeded.
export function browserPlan(a: Account): CallCreateWebCallParams {
  const approved = bindingFor(a.id).browser;
  const c = a.c;
  if (!approved || approved.agent !== c.agent || c.phone)
    throw new Problem("No approved test agent.", 403);
  if (
    !c.profile ||
    !c.retell ||
    !c.llm ||
    !c.profile.voice ||
    !c.voices?.some(
      (v) => v.id === c.profile?.voice && v.gender === c.profile.gender,
    ) ||
    c.synced !== agentSnapshot(c.profile)
  )
    throw new Problem("Test agent is not ready.", 409);
  return {
    agent_id: approved.agent,
    agent_version: approved.version,
    agent_override: {
      agent: { max_call_duration_ms: 60000 },
      retell_llm: { general_tools: [] },
    },
  };
}

const busyIntervals = z.array(
  z
    .object({
      start: z.iso.datetime({ offset: true }),
      end: z.iso.datetime({ offset: true }),
    })
    .refine((b) => Date.parse(b.start) < Date.parse(b.end)),
);
const iso = (seconds: number) => new Date(seconds * 1000).toISOString();

async function readBusy(
  refresh: string,
  id: string,
  times: number[],
  p: Profile,
) {
  const { access_token } = await tokens({
    refresh_token: refresh,
    grant_type: "refresh_token",
  });
  if (typeof access_token !== "string" || !access_token) throw new Error();
  const data = await external(
    "https://www.googleapis.com/calendar/v3/freeBusy",
    {
      method: "POST",
      headers: {
        Authorization: "Bearer " + access_token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        timeMin: iso(times[0]),
        timeMax: iso(times[times.length - 1] + p.duration * 60),
        items: [{ id }],
      }),
    },
  );
  const cal = data.calendars?.[id];
  if (
    cal?.errors !== undefined &&
    (!Array.isArray(cal.errors) || cal.errors.length)
  )
    throw new Error();
  return busyIntervals.parse(cal?.busy);
}

// Never invoke the inbound booking function, hold a slot or insert an event.
export async function calendarRehearsal(a: Account, slot?: number) {
  const id = bindingFor(a.id).calendar;
  if (!id) throw new Problem("No test calendar assigned.", 403);
  const { profile: p, refresh } = a.c;
  if (!p || !refresh) throw new Problem("Test calendar is not ready.", 409);
  const times = candidates(p);
  if (!times.length || (slot !== undefined && !times.includes(slot)))
    throw new Problem("Outside test availability.", 409);
  const busy = await readBusy(refresh, id, times, p).catch(() => {
    throw new Problem("Could not verify test availability.", 502);
  });
  const free = times.filter(
    (t) =>
      !busy.some(
        (b) =>
          Date.parse(b.start) < (t + p.duration * 60) * 1000 &&
          Date.parse(b.end) > t * 1000,
      ),
  );
  const result = {
    simulation: true,
    booked: false,
    zone: p.zone,
    duration: p.duration,
  };
  if (slot === undefined) return { ...result, slots: free.slice(0, 24) };
  if (!free.includes(slot)) throw new Problem("Time unavailable.", 409);
  return { ...result, slot, available: true };
}

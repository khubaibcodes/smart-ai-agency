import "server-only";
import type { CallCreateWebCallParams } from "retell-sdk/resources/call.js";
import { z } from "zod";
import { agentSnapshot } from "./profile";
import { Problem, type Account } from "./server";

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

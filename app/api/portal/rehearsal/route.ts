import type { NextRequest } from "next/server";
import { z } from "zod";
import { account, failure, json, origin, session } from "@/lib/portal/server";
import { browserPlan, calendarRehearsal } from "@/lib/portal/rehearsal";

import { issueVoice, approvedWindow } from "@/lib/portal/voice-session";

const revision = z.number().int().nonnegative();
const input = z.discriminatedUnion("op", [
  z.strictObject({
    op: z.literal("issue"),
    revision,
    approval: z.string().min(1).max(64),
    consent: z.literal(true),
  }),
  z.strictObject({ op: z.literal("prepare"), revision }),
  z.strictObject({ op: z.literal("availability"), revision }),
  z.strictObject({
    op: z.literal("simulate"),
    revision,
    slot: z.number().int().positive(),
    confirmed: z.literal(true),
  }),
]);

export async function POST(req: NextRequest) {
  const browser = process.env.SARA_BROWSER_PREFLIGHT === "yes";
  const calendar = process.env.SARA_CALENDAR_REHEARSAL === "yes";
  if (!browser && !calendar) return json({}, 404);
  if (
    req.headers.get("origin") !== origin ||
    req.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
      "application/json" ||
    req.nextUrl.search
  )
    return json({}, 403);
  try {
    const auth = session(req);
    const raw = await req.text();
    if (raw.length > 1024) return json({}, 413);
    let parsed;
    try {
      parsed = input.safeParse(JSON.parse(raw));
    } catch {
      return json({}, 400);
    }
    if (!parsed.success) return json({}, 400);
    const data = parsed.data;
    if (!(data.op === "prepare" || data.op === "issue" ? browser : calendar))
      return json({}, 404);
    const a = await account({ session: auth });
    if (a.revision !== data.revision) return json({}, 409);
    if (data.op === "issue") {
      return json(await issueVoice(a, auth, data.approval));
    }
    if (data.op === "prepare") {
      const plan = browserPlan(a);
      return json({
        prepared: true,
        approval: approvedWindow(a)?.id,
        callStarted: false,
        maxDurationMs: plan.agent_override?.agent?.max_call_duration_ms,
      });
    }
    return json(
      await calendarRehearsal(
        a,
        data.op === "simulate" ? data.slot : undefined,
      ),
    );
  } catch (e) {
    return failure(e);
  }
}

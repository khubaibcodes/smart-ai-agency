import type { NextRequest } from "next/server";
import { z } from "zod";
import { callbackNote as note } from "@/lib/portal/callback";
import { account, db, failure, json, open, origin, seal, session } from "@/lib/portal/server";

const requestId = z.string().uuid();
const viewer = z.string().email();
const page = z.number().int().min(0).max(10000).optional();
const count = z.number().int().nonnegative();
const currency = z.enum(["USD","AUD","NZD","GBP","EUR","CAD","PKR","AED","INR","SGD"]);
const job = z.strictObject({
  outcome:z.enum(["pending","won","lost"]),version:count,currency:currency.nullable(),
  cents:count.max(999999999).nullable(),
});
const input = z.discriminatedUnion("op", [
  z.strictObject({ op: z.literal("list"), viewer, page }),
  z.strictObject({ op: z.literal("job"),viewer,requestId,page,job:job.refine(j=>j.outcome==="won"
    ? j.currency!==null && j.cents!==null : j.currency===null && j.cents===null) }),
  z.strictObject({ op: z.literal("add"), viewer, requestId, note }),
  z.strictObject({ op: z.literal("done"), viewer, requestId }),
]);
const state = z.enum(["queued","retry","sending","sent","failed","review"]);
const stored = z.object({
  report:z.array(z.object({age:count.max(29),total:count,completed:count,elapsed:count,
    won:count,lost:count,currency:currency.nullable(),cents:count})).max(330).nullish(),
  items: z.array(z.object({
    job:job.nullish(),
    requestId, payload: z.string(), created: z.number().int(), done: z.number().int().nullable(),
    overdue:z.boolean().optional(),
    mail:z.object({new:state, reminder:state}).nullish(),
  })).max(70),
});

export async function POST(req: NextRequest) {
  if (process.env.NEXT_PUBLIC_SARA_CALLBACKS !== "yes") return json({}, 404);
  if (req.headers.get("origin") !== origin ||
      req.headers.get("content-type")?.split(";")[0].trim() !== "application/json")
    return json({}, 403);
  try {
    const s = session(req);
    const raw = await req.text();
    if (raw.length > 4096) return json({}, 413);
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return json({}, 400);
    }
    const data = input.safeParse(parsed);
    if (!data.success) return json({error:"Check all fields and include the country code."}, 400);
    const action = data.data;
    const a = await account({session:s});
    // The email only detects a stale tab. The session alone selects the tenant.
    if (a.email !== action.viewer) return json({}, 403);
    const context = {session:s, tenant:a.id};
    const scope = (id: string) => `callback:${a.id}:${id}`;
    const result = action.op === "list"
      ? await db("callbacks", {...context,page:action.page})
      : action.op === "job"
        ? await db("callback_job",{...context,requestId:action.requestId,page:action.page,...action.job})
      : action.op === "done"
        ? await db("callback_done", {...context, requestId:action.requestId})
        : await db("callback_add", {...context, requestId:action.requestId,
            payload:seal(scope(action.requestId), action.note)});
    const {items,report} = stored.parse(result);
    return json({report,items:items.map(({payload,...row}) => ({
      ...row, note:note.parse(open(scope(row.requestId),payload)),
    }))});
  } catch (error) {
    return failure(error);
  }
}

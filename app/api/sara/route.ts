import { enqueue } from "@/lib/sara-delivery";
export const maxDuration = 120;
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { get, put } from "@vercel/blob";
import { z } from "zod";
import channels from "@/lib/traffic-channels.json";
import pages from "@/lib/industries.json";
import { industryGreeting, permission, requestCopy, scenes } from "@/lib/sara-demo";

export const preferredRegion = "syd1";
const digest = (s: string) => createHash("sha256").update(s).digest("hex");
const secret = () => randomBytes(32).toString("hex");
const opts = {
  access: "private",
  addRandomSuffix: false,
  contentType: "application/json",
} as const;
const read = async (key: string) => {
  const data = await get(key, { access: "private", useCache: false });
  return data?.statusCode === 200 ? new Response(data.stream).json() : null;
};
const signup = z.object({
  business: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[\p{L}\p{M}\p{N} &'’(),+\-]+$/u),
  email: z.string().trim().toLowerCase().max(200).pipe(z.email()),
  industry: z.enum(Object.keys(scenes) as (keyof typeof scenes)[]),
  marketing: z.boolean(),
  plan:z.literal("sara-2").optional(),
  priority:z.enum(["missed","booking","handover"]).optional(),
  channel:z.string().refine(v=>channels.includes(v)).optional(),
  landing: z.string().max(40).optional(),
  website: z
    .string()
    .max(200)
    .refine(
      (value) =>
        !value || (/^https?:\/\/[^\s@]+$/i.test(value) && URL.canParse(value)),
    ),
  timezone: z
    .string()
    .max(64)
    .refine((value) => {
      try {
        new Intl.DateTimeFormat("en", { timeZone: value });
        return true;
      } catch {
        return false;
      }
    }),
});
const action = z.object({
  acceptOffers:z.boolean().optional(),
  action: z.enum(["confirm", "stop"]),
  token: z.string().regex(/^[a-f0-9]{64}$/),
});
const answer = (status = 200) =>
  Response.json({ ok: status === 200 }, { status });
const production = process.env.VERCEL_ENV === "production";
const worker = process.env.SARA_WORKER_URL || (production ? "https://sara-sellbird.smart-ai-sara-mail.workers.dev" : "");
// Derive a dedicated application secret using the existing production-only key.
// Only the derived value is provisioned in Cloudflare, never the storage credential.
function bridgeKey() {
  if (process.env.SARA_WORKER_KEY) return process.env.SARA_WORKER_KEY;
  const root = process.env.BLOB_READ_WRITE_TOKEN;
  return production && root ? createHmac("sha256", root).update("sara-sellbird/production/bridge/v1").digest("hex") : "";
}
async function cloud(data: object) {
  const url = new URL(worker);
  const key = bridgeKey();
  if (!key || url.protocol !== "https:" || !url.hostname.endsWith(".workers.dev"))
    return answer(503);
  const response = await fetch(url, {
    method: "POST", redirect: "error", cache: "no-store",
    headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
    body: JSON.stringify(data), signal: AbortSignal.timeout(15000),
  });
  return answer([200,400,410,429].includes(response.status) ? response.status : 503);
}
const limits = new Map<string, number>();
export async function POST(req: Request) {
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    req.headers.get("sec-fetch-site") === "cross-site" ||
    (req.headers.has("origin") &&
      !["https://", "http://"].some(
        (s) => s + req.headers.get("host") === req.headers.get("origin"),
      ))
  )
    return answer(403);
  if (Number(req.headers.get("content-length")) > 4096) return answer(413);
  const input = await req.json().catch(() => null);
  const now = new Date();
  try {
    if (input?.action === "health" && worker) {
      const key = bridgeKey();
      const auth = Buffer.from(req.headers.get("authorization") || "");
      const expected = Buffer.from("Bearer " + key);
      if (!key || auth.length !== expected.length || !timingSafeEqual(auth, expected)) return answer(401);
      const status = await cloud({ action: "check" });
      if (!status.ok) return status;
      return answer();
    }
    if (input?.action) {
      const parsed = action.safeParse(input);
      if (!parsed.success) return answer(400);
      const { token, action: kind } = parsed.data;
      if (worker) return await cloud(parsed.data);
      const id = digest(token);
      const record = await read("requests/" + id);
      if (!record) return answer(410);
      const address = digest(record.email);
      if (kind === "stop") {
        await put("stopped/" + address, JSON.stringify({ id, at: now }), {
          ...opts,
          allowOverwrite: true,
        });
        return answer();
      }
      if (
        Date.parse(record.expires) < +now ||
        (await read("stopped/" + address))
      )
        return answer(410);
      if (!(await read("confirmed/" + id))) {
        await put(
          "confirmed/" + id,
          JSON.stringify({
            id,
            at: now,
            marketing: record.marketing,
            version: record.version,
          }),
          opts,
        );
        await wake();
      }
      enqueue(id);
      return answer();
    }
    if (input?.fax) return answer();
    const parsed = signup.safeParse(input);
    if (!parsed.success) return answer(400);
    const { email, business, industry, landing } = parsed.data;
    if(landing && !pages.some(p=>p.slug===landing && p.scene===industry))return answer(400);
    const ip =
      req.headers.get("x-vercel-forwarded-for") ||
      req.headers.get("x-real-ip") ||
      "local";
    const key = digest(ip + Math.floor(+now / 3600000));
    if (limits.size > 5000) limits.clear();
    limits.set(key, (limits.get(key) || 0) + 1);
    if (limits.get(key)! > 5) return answer(429);
    const token = secret();
    const id = digest(token);
    const record = {
      ...parsed.data,
      report:parsed.data.plan ? {
        example:pages.find(p=>p.scene===industry)?.summary||"A caller wants to discuss availability and would like a callback.",
        demoPath:pages.find(p=>p.scene===industry) ? "/ai-receptionist-for-"+pages.find(p=>p.scene===industry)!.slug+"#sample-call" : "/#create-receptionist"
      }:undefined,
      country:(req.headers.get("x-vercel-ip-country")||"").match(/^[A-Z]{2}$/)?.[0]||"XX",
      token,
      version: "sara-v1",
      source: landing ? "/ai-receptionist-for-"+landing+"#try-sara" : "/#try-sara",
      permission,
      requestCopy,
      requested: now,
      expires: new Date(+now + 48 * 3600000),
      sample: industryGreeting(business, industry, landing),
    };
    if (worker) {
      return await cloud({ ...record, action: "request", bucket: key });
    }
    const address = digest(email);
    if (await read("stopped/" + address)) return answer();
    const slot = "limits/" + now.toISOString().slice(0, 10) + "/" + address;
    if (await read(slot)) return answer();
    await put(slot, JSON.stringify({ id }), opts);
    try {
      await put("requests/" + id, JSON.stringify(record), opts);
    } catch (e) {
      const { del } = await import("@vercel/blob");
      await del(slot);
      throw e;
    }
    await wake();
    enqueue(id);
    return answer();
  } catch {
    return answer(503);
  }
}
async function wake() {
  // The worker also reconciles periodically if the notification write fails.
  await put("activity", JSON.stringify(secret()), {
    ...opts,
    allowOverwrite: true,
  }).catch(() => {});
}

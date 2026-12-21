import { createHash } from "node:crypto";
import { z } from "zod";
import { workerResponse } from "@/lib/sara-worker";

const timeZone = "Pacific/Auckland";
const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone,
  weekday: "short",
  hour: "2-digit",
  hourCycle: "h23",
});
function slots() {
  const now = Date.now() / 1000;
  const open: number[] = [];
  for (
    let slot = Math.ceil((now + 43200) / 1800) * 1800;
    slot < now + 21 * 86400;
    slot += 1800
  ) {
    const parts = clock.formatToParts(slot * 1000);
    const hour = Number(parts.find((p) => p.type === "hour")?.value);
    if (
      hour >= 9 &&
      hour < 17 &&
      !parts.some(
        (p) => p.type === "weekday" && ["Sat", "Sun"].includes(p.value),
      )
    )
      open.push(slot);
  }
  return open;
}
const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
export async function GET() {
  try {
    const result = await workerResponse({ action: "slots" });
    if (result.ok) {
      const { taken } = await result.json();
      return json({ slots: slots().filter((slot) => !taken.includes(slot)) });
    }
  } catch {}
  return json({}, 503);
}
const schema = z.union([
  z.object({
    action: z.literal("reserve"),
    slot: z.number().int(),
    name: z
      .string()
      .trim()
      .min(2)
      .max(80)
      .regex(/^[^<>\r\n]+$/),
    email: z.string().trim().toLowerCase().email().max(254),
  }),
  z.object({
    action: z.enum(["meetingStatus", "confirmMeeting", "cancelMeeting"]),
    token: z.string().regex(/^[a-f0-9]{64}$/),
  }),
]);
export async function POST(req: Request) {
  if (
    req.headers.get("sec-fetch-site") === "cross-site" ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return json({}, 403);
  const input = schema.safeParse(await req.json().catch(() => null));
  if (!input.success) return json({}, 400);
  const data = input.data;
  let payload: Record<string, unknown> = data;
  if (data.action === "reserve") {
    if (!slots().includes(data.slot)) return json({}, 409);
    const ip =
      req.headers.get("x-vercel-forwarded-for") ||
      req.headers.get("x-real-ip") ||
      "local";
    const bucket = createHash("sha256")
      .update(ip + ":" + Math.floor(Date.now() / 3600000))
      .digest("hex");
    const label =
      new Date(data.slot * 1000).toLocaleString("en-NZ", {
        timeZone,
        dateStyle: "full",
        timeStyle: "short",
      }) + " (New Zealand time)";
    payload = { ...data, bucket, label };
  }
  try {
    const r = await workerResponse(payload);
    return json(r.ok ? await r.json() : {}, r.status);
  } catch {
    return json({}, 503);
  }
}

import { createHash } from "node:crypto";
import { z } from "zod";
import { workerResponse } from "@/lib/sara-worker";
import { isTimeZone, openSlots, slotLabel } from "@/lib/meeting-times";

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
export async function GET() {
  try {
    const result = await workerResponse({ action: "slots" });
    if (result.ok) {
      const { taken } = await result.json();
      return json({ slots: openSlots().filter((slot) => !taken.includes(slot)) });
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
    /** The visitor's own time zone, so the emails show their time. */
    timeZone: z.string().max(80).refine(isTimeZone).optional(),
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
    const { timeZone, ...booking } = data;
    if (!openSlots().includes(data.slot)) return json({}, 409);
    const ip =
      req.headers.get("x-vercel-forwarded-for") ||
      req.headers.get("x-real-ip") ||
      "local";
    const bucket = createHash("sha256")
      .update(ip + ":" + Math.floor(Date.now() / 3600000))
      .digest("hex");
    payload = { ...booking, bucket, label: slotLabel(data.slot, timeZone) };
  }
  try {
    const r = await workerResponse(payload);
    return json(r.ok ? await r.json() : {}, r.status);
  } catch {
    return json({}, 503);
  }
}

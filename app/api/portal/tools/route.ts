import { allowedStagingValue } from "@/lib/sara-deployment";
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { account, json, mac } from "@/lib/portal/server";
import { calendar } from "@/lib/portal/calendar";
import { profileSchema } from "@/lib/portal/profile";
import { verifiedInboundCall } from "@/lib/portal/providers";
export const maxDuration = 60;
export async function POST(req: Request) {
  try {
    const id = req.headers.get("x-sara-tenant") || "",
      key = req.headers.get("x-sara-key") || "";
    if (
      !/^[a-f0-9]{32}$/.test(id) ||
      !/^[a-f0-9]{64}$/.test(key) ||
      !timingSafeEqual(Buffer.from(key), Buffer.from(mac("tools:" + id)))
    )
      return json({}, 403);
    const a = await account({ id });
    const { call, name, args } = await req.json();
    if (
      !a.c.agent ||
      !a.c.phone ||
      call?.agent_id !== a.c.agent ||
      call?.to_number !== a.c.phone ||
      call.direction !== "inbound" ||
      typeof call.call_id !== "string"
    )
      return json({}, 403);
    if (!(await verifiedInboundCall(a, call.call_id))) return json({}, 403);
    const p = profileSchema.parse(JSON.parse(a.c.synced || "null"));
    if (!p.booking) return json({}, 403);
    if (name === "availability") return json(await calendar(a, p));
    if (name !== "book") return json({}, 400);
    const fields = z
      .object({
        slot: z.number().int(),
        confirmed: z.literal(true),
        name: z
          .string()
          .trim()
          .min(1)
          .max(90)
          .regex(/^[^<>\r\n]+$/),
        phone: z.string().regex(/^[+0-9 ()-]{7,25}$/),
      })
      .parse(args);
    if (!allowedStagingValue(fields.phone, "CALLER")) return json({}, 403);
    return json(await calendar(a, p, { ...fields, ref: call.call_id }));
  } catch {
    return json({
      confirmed: false,
      status: "review",
      message:
        "Unable to confirm. Ask the caller to contact the team directly.",
    });
  }
}

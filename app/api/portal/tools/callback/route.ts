import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { account, db, json, mac, open, seal } from "@/lib/portal/server";
import { callbackEnabled, client } from "@/lib/portal/providers";
import { agentSnapshot } from "@/lib/portal/profile";
import { callbackNote } from "@/lib/portal/callback";

const input = z.object({
  name: z.literal("request_callback"),
  call: z.object({
    call_id: z.string().regex(/^[A-Za-z0-9_-]{1,128}$/),
    call_type: z.literal("phone_call"),
    direction: z.literal("inbound"),
    agent_id: z.string().min(1),
    to_number: z.string().min(1),
  }),
  args: callbackNote.extend({confirmed: z.literal(true), routine: z.literal(true)}),
});

function failed(status: number) {
  return json({saved:false, message:"Could not confirm a callback request. Contact the team directly."}, status);
}

export async function POST(req: Request) {
  const tenant = process.env.SARA_INBOUND_CALLBACK_TENANT;
  const agent = process.env.SARA_INBOUND_CALLBACK_AGENT;
  if (process.env.NEXT_PUBLIC_SARA_CALLBACKS !== "yes" || !tenant || !agent ||
      !/^[a-f0-9]{32}$/.test(tenant)) return failed(404);
  try {
    const key = req.headers.get("x-sara-key") || "";
    if (req.headers.get("x-sara-tenant") !== tenant || !/^[a-f0-9]{64}$/.test(key) ||
        !timingSafeEqual(Buffer.from(key), Buffer.from(mac("callback-tool:" + tenant + ":" + agent))))
      return failed(403);
    const parsed = input.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return failed(400);
    const {call,args} = parsed.data;
    const a = await account({id:tenant});
    if (a.id !== tenant || !callbackEnabled(a) || !a.c.profile || a.c.pendingCreation ||
        a.c.synced !== agentSnapshot(a.c.profile) || call.agent_id !== agent ||
        call.to_number !== a.c.phone) return failed(403);

    // A tool header alone cannot establish that a real call is still active.
    const live = await client(a.c.retell).call.retrieve(call.call_id, {timeout:5000});
    if (live.call_type !== "phone_call" || live.call_id !== call.call_id ||
        live.call_status !== "ongoing" || live.direction !== "inbound" ||
        live.agent_id !== agent || live.to_number !== a.c.phone) return failed(403);

    const {name,phone,area,issue,window} = args;
    const note = {name,phone,issue,area,window};
    // Stable opaque UUID for one callback per inbound call. No raw call ID in storage.
    const h = mac("inbound-callback:" + tenant + ":" + call.call_id);
    const requestId = [h.slice(0,8),h.slice(8,12),"8"+h.slice(13,16),"a"+h.slice(17,20),h.slice(20,32)].join("-");
    const scope = "callback:" + tenant + ":" + requestId;
    const result = await db("callback_inbound", {
      id:tenant, revision:a.revision, requestId, payload:seal(scope,note),
    });
    if (result?.requestId !== requestId || typeof result.payload !== "string") return failed(503);
    const stored = callbackNote.parse(open(scope,result.payload));
    if (stored.name !== name || stored.phone !== phone || stored.issue !== issue ||
        stored.area !== area || stored.window !== window) return failed(409);
    return json({saved:true, message:"Callback request recorded. No appointment or return time is guaranteed."});
  } catch {
    return failed(503);
  }
}

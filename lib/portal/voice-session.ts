import "server-only";
import { z } from "zod";
import { client } from "./providers";
import { browserPlan } from "./rehearsal";
import { db, Problem, type Account } from "./server";

// One explicitly reviewed tenant and immutable version per approval.
// All timestamps here are UTC seconds. The approval label is not a bearer grant.
const windowSchema = z.strictObject({
  id: z.string().regex(/^[a-zA-Z0-9_-]{1,64}$/),
  tenant: z.string().regex(/^[a-f0-9]{32}$/),
  agent: z.string().min(1),
  version: z.number().int().nonnegative(),
  revision: z.number().int().nonnegative(),
  start: z.number().int().positive(),
  end: z.number().int().positive(),
});
export function approvedWindow(a: Account) {
  if (
    process.env.SARA_BROWSER_PREFLIGHT !== "yes" ||
    process.env.SARA_BROWSER_ISSUANCE !== "yes"
  )
    return;
  const plan = browserPlan(a);
  try {
    const w = windowSchema.parse(
      JSON.parse(process.env.SARA_VOICE_APPROVAL || ""),
    );
    const now = Math.floor(Date.now() / 1000);
    if (
      a.id === w.tenant &&
      a.revision === w.revision &&
      plan.agent_id === w.agent &&
      plan.agent_version === w.version &&
      w.start <= now &&
      // Leave room for the provider timeout and maximum token lifetime.
      now + 130 < w.end &&
      w.end - w.start <= 600
    )
      return w;
  } catch {
    return;
  }
}

const iceUrl = z.string().regex(/^(?:stun|turn|turns):[^\s]+$/i);
const connection = z.object({
  access_token: z.string().min(1),
  call_id: z.string().min(1),
  transport: z.literal("gateway"),
  expires_at: z.number().int(),
  ice_servers: z.array(
    z.object({
      urls: z.union([iceUrl, z.array(iceUrl).min(1)]),
      username: z.string().optional(),
      credential: z.string().optional(),
    }),
  ),
});

export async function issueVoice(
  a: Account,
  session: string,
  approval: string,
) {
  const w = approvedWindow(a);
  if (!w || w.id !== approval)
    throw new Problem("Voice test unavailable.", 403);
  const plan = browserPlan(a);
  const reservation = await db("reserve_voice", {
    session,
    tenant: a.id,
    revision: a.revision,
    approval: w.id,
    start: w.start,
    end: w.end,
  });
  if (reservation?.reserved !== true || approvedWindow(a)?.id !== approval)
    throw new Problem("Voice test unavailable.", 503);
  // No retries or automatic refund, including on ambiguous timeout.
  try {
    const issuedAt = Date.now();
    const grant = connection.parse(
      await client(a.c.retell).call.createWebCall(plan),
    );
    // Reject rather than shortening a provider token only in the UI.
    if (
      grant.expires_at <= Date.now() ||
      grant.expires_at > issuedAt + 120000 ||
      grant.expires_at > w.end * 1000
    )
      throw new Error();
    return {
      accessToken: grant.access_token,
      callId: grant.call_id,
      transport: grant.transport,
      iceServers: grant.ice_servers,
      expiresAt: grant.expires_at,
    };
  } catch {
    throw new Problem(
      "Voice test could not start. Do not retry this approval.",
      502,
    );
  }
}

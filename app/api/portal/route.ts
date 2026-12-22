import { allowProvider, googleConfig } from "@/lib/sara-deployment";
import { NextRequest } from "next/server";
import { randomBytes, randomInt } from "node:crypto";
import { z } from "zod";
import {
  account,
  cookie,
  db,
  failure,
  json,
  mac,
  origin,
  Problem,
  publicView,
  save,
  session,
} from "@/lib/portal/server";
import { callback, calendar, scope } from "@/lib/portal/calendar";
import { profileSchema } from "@/lib/portal/profile";
import { client, sync, verifyLine, voices } from "@/lib/portal/providers";
import { webTestRequest } from "@/lib/portal/web-test";
import { usage } from "@/lib/portal/usage";
import { notification } from "@/lib/portal/notifications";
import { listBookings, manageBooking } from "@/lib/portal/management";
import { integrationHealth } from "@/lib/portal/health";
const email = z.string().trim().toLowerCase().email().max(254);
const opts = {
  secure: true,
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
};
export async function GET(req: NextRequest) {
  try {
    return json(publicView(await account({ session: session(req) })));
  } catch (e) {
    return failure(e);
  }
}
export async function POST(req: NextRequest) {
  try {
    if (
      req.headers.get("origin") !== origin ||
      !req.headers.get("content-type")?.startsWith("application/json")
    )
      return json({}, 403);
    const raw = await req.text();
    if (raw.length > 16000) return json({}, 413);
    const data = JSON.parse(raw),
      op = data.op;
    if (op === "request" || op === "verify") {
      const address = email.parse(data.email);
      const code =
        op === "request"
          ? String(randomInt(10000000, 100000000))
          : z
              .string()
              .regex(/^\d{8}$/)
              .parse(data.code);
      const digest = mac("code:" + address + ":" + code);
      if (op === "request") {
        const ip =
          req.headers.get("x-vercel-forwarded-for") ||
          req.headers.get("x-real-ip") ||
          "local";
        await db(op, {
          email: address,
          code,
          digest,
          bucket: mac(ip + Math.floor(Date.now() / 3600000)),
        });
        return json({ sent: true });
      }
      const token = randomBytes(32).toString("hex");
      await db(op, {
        email: address,
        digest,
        session: mac("session:" + token),
      });
      const r = json({ verified: true });
      r.cookies.set(cookie, token, { ...opts, maxAge: 43200 });
      return r;
    }
    const s = session(req);
    if (op === "logout") {
      await db(op, { session: s });
      const r = json({});
      r.cookies.set(cookie, "", { ...opts, maxAge: 0 });
      return r;
    }
    const a = await account({ session: s }),
      c = a.c;
    if (data.revision !== a.revision)
      throw new Problem("Refresh to load the latest changes.", 409);
    if (op === "access") {
      if (!a.owner) return json({}, 403);
      await db(op, {
        session: s,
        email: email.parse(data.email),
        enabled: z.boolean().parse(data.enabled),
      });
      return json(publicView(await account({ session: s })));
    }
    if (op === "profile") c.profile = profileSchema.parse(data.profile);
    else if (op === "retell") {
      const key = z.string().trim().min(10).max(300).parse(data.key);
      const rows = await voices(key);
      if (c.agent) await client(key).agent.retrieve(c.agent);
      if (!rows.length) throw new Problem("Add a supported voice in Retell.");
      c.retell = key;
      c.voices = rows;
    } else if (op === "sync") {
      await sync(a);
    } else if (op === "web_test") {
      if (!publicView(a).webTestReady || data.acceptCharges !== true)
        throw new Problem("Web voice testing requires enablement and consent.", 403);
      if (!c.agent || !c.llm || !c.profile || !c.retell || !publicView(a).synced)
        throw new Problem("Save your settings and sync the agent before testing.");
      // Rate-limit on the authenticated tenant before using the provider.
      await db("web_test", { session: s, revision: a.revision });
      const api = client(c.retell);
      const llm = await api.llm.retrieve(c.llm);
      if (
        llm.starting_state || llm.mcps?.length ||
        ("states" in llm && Array.isArray(llm.states) && llm.states.length)
      )
        throw new Problem("Use the Sara-managed single-prompt agent for safe voice tests.");
      const call = await api.call.createWebCall(
        webTestRequest(c.agent, c.llm, llm.version, c.profile),
      );
      // Return only connection details. The Retell API key stays server-side.
      return json({
        callId: call.call_id,
        accessToken: call.access_token,
        transport: call.transport,
        iceServers: call.ice_servers,
        expiresAt: call.expires_at,
      });
    } else if (op === "health") {
      await db("health", { session: s, revision: a.revision });
      return json({ checks: await integrationHealth(a) });
    } else if (op === "booking_list") {
      return json({ bookings: await listBookings(a, s) });
    } else if (op === "manage_booking") {
      const ref = z.string().regex(/^[a-f0-9]{64}$/).parse(data.ref);
      const action = z.enum(["cancel", "reschedule"]).parse(data.action);
      if (data.confirmed !== true) throw new Problem("Confirm the appointment change first.");
      const target = action === "cancel" ? null : z.number().int().positive().parse(data.slot);
      return json(await manageBooking(a, s, ref, action, target));
    } else if (op === "notification_preview" || op === "notify") {
      const ref = z.string().regex(/^[a-f0-9]{64}$/).parse(data.ref);
      if (op === "notification_preview") return json(await notification(a, s, ref));
      if (data.consent !== true || data.acceptCharges !== true)
        throw new Problem("Confirm recipient consent and possible provider charges.", 403);
      const input = z.discriminatedUnion("channel", [
        z.object({ channel: z.literal("email"), email }),
        z.object({ channel: z.literal("sms"), sid: z.string().regex(/^AC[a-fA-F0-9]{32}$/),
          token: z.string().regex(/^[a-fA-F0-9]{32}$/), number: z.string().regex(/^\+[1-9]\d{7,14}$/) }),
      ]).parse(data);
      return json(await notification(a, s, ref, input));
    } else if (op === "usage") {
      return json(await usage(a, s, z.union([z.literal(7), z.literal(30)]).parse(data.days)));
    } else if (op === "calls") {
      if (!c.agent) return json({ calls: [] });
      const rows = await client(c.retell).call.list({
        filter_criteria: { agent: [{ agent_id: c.agent }] },
        limit: 20,
      });
      return json({
        calls: rows.items
          .filter((x) => x.agent_id === c.agent)
          .map((x) => ({
            id: x.call_id,
            status: x.call_status,
            start: x.start_timestamp,
            seconds: Math.round((x.duration_ms || 0) / 1000),
          })),
      });
    } else if (op === "google") {
      if (!publicView(a).googleReady)
        throw new Problem("Calendar registration pending.");
      const stamp = String(Date.now());
      return json({
        url:
          "https://accounts.google.com/o/oauth2/v2/auth?" +
          new URLSearchParams({
            client_id: googleConfig().id!,
            redirect_uri: callback,
            response_type: "code",
            scope,
            access_type: "offline",
            prompt: "select_account consent",
            state: stamp + "." + mac(s + ":" + a.revision + ":" + stamp),
          }),
      });
    } else if (op === "availability") {
      if (!c.profile) throw new Problem("Save a profile first.");
      return json(await calendar(a, c.profile, undefined, true));
    } else if (op === "disconnect") {
      delete c.refresh;
    } else if (op === "twilio" || op === "activate") {
      const { number, domain } = await verifyLine(data);
      if (op === "activate") {
        if (!allowProvider("PHONE"))
          throw new Problem("Live routing is disabled to avoid charges.", 403);
        if (
          !c.agent ||
          !publicView(a).synced ||
          c.phone ||
          c.trunks?.[number] !== domain ||
          data.acceptCharges !== true ||
          (c.profile?.booking && !c.refresh)
        )
          throw new Problem("Verify the line and sync the agent first.");
        await client(c.retell).phoneNumber.import({
          phone_number: number,
          termination_uri: domain,
          inbound_agents: [
            { agent_id: c.agent, weight: 1, agent_version: "latest" },
          ],
        });
        c.phone = number;
      }
      c.trunks = { [number]: domain };
    } else return json({}, 400);
    await save(a, s);
    return json(publicView(a));
  } catch (e) {
    if (e instanceof z.ZodError)
      return json(
        { error: "Check the fields, code length and opening hours." },
        400,
      );
    return failure(e);
  }
}

/** Real Next handlers, Retell SDK request shaping, crypto and SQLite worker.
 * Only the network is simulated. Any unexpected destination fails closed.
 */
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { NextRequest } from "next/server.js";

const root = new URL("../", import.meta.url);
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "server-only")
      return { url: "data:text/javascript,export{}", shortCircuit: true };
    if (specifier === "next/server") return next("next/server.js", context);
    if (
      context.parentURL?.startsWith(root.href) &&
      !context.parentURL.includes("/node_modules/")
    ) {
      let path = specifier.startsWith("@/")
        ? new URL(specifier.slice(2), root)
        : specifier.startsWith(".")
          ? new URL(specifier, context.parentURL)
          : null;
      if (path && existsSync(fileURLToPath(path) + ".ts"))
        return next(path.href + ".ts", context);
    }
    return next(specifier, context);
  },
});
process.env.SARA_WORKER_URL = "https://test-isolated.workers.dev";
process.env.SARA_WORKER_KEY = "local-test-only";
process.env.SARA_PORTAL_ORIGIN = "https://sara.test.invalid";
process.env.SARA_GOOGLE_ID = "fake-google-id";
process.env.SARA_GOOGLE_SECRET = "fake-google-secret";
process.env.SARA_ALLOW_PHONE = "no";
const { POST: portal } = await import("../app/api/portal/route.ts");
const { POST: tool } = await import("../app/api/portal/tools/route.ts");
const { seal, mac, origin } = await import("../lib/portal/server.ts");
const { candidates } = await import("../lib/portal/calendar.ts");
hooks.deregister();

test("end-to-end isolated inbound booking and integration checks", async (t) => {
  const folder = mkdtempSync(tmpdir() + "/sara-integration-"),
    path = folder + "/store.sqlite";
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const bridge = (input) => {
    const r = spawnSync("python", ["tests/sara-worker-fixture.py", path], {
      input: JSON.stringify(input),
      encoding: "utf8",
    });
    assert.equal(r.status, 0, r.stderr);
    return JSON.parse(r.stdout);
  };
  const id = "a".repeat(32),
    other = "b".repeat(32),
    session = "local-session";
  const phone = "+15550100001",
    sid = "AC" + "a".repeat(32),
    trunk = "TK" + "b".repeat(32);
  const profile = {
    business: "Test Clinic",
    agent: "Sara",
    industry: "Dental",
    services: "Checkups",
    greeting: "",
    instructions: "",
    style: "Friendly",
    gender: "female",
    speed: 1,
    voice: "voice-test",
    zone: "Pacific/Auckland",
    days: [1, 2, 3, 4, 5],
    start: 9,
    end: 17,
    duration: 30,
    booking: true,
  };
  const config = {
    profile,
    synced: JSON.stringify(profile),
    agent: "agent-test",
    llm: "llm-test",
    retell: "fake-retell-key",
    refresh: "fake-calendar-token",
    phone,
    trunks: { [phone]: "test.pstn.twilio.com" },
  };
  bridge({
    action: "seed",
    accounts: [
      {
        id,
        email: "fixture@example.invalid",
        config: seal(id, config),
        session: mac("session:" + session),
      },
      {
        id: other,
        email: "other@example.invalid",
        config: seal(other, { ...config, agent: "other-agent" }),
        session: mac("session:other"),
      },
    ],
  });
  const events = new Map();
  let writes = 0,
    lostResponse = false,
    changes = 0, smsWrites = 0, emailWrites = 0, loseChangeBeforeWrite = false, lostSms = false,
    providerCall = {
      call_id: "call-good",
      call_type: "phone_call",
      direction: "inbound",
      call_status: "ongoing",
      agent_id: config.agent,
      to_number: phone,
      from_number: "+15550100002",
    };
  t.mock.method(globalThis, "fetch", async (input, init = {}) => {
    const request = new Request(input, init),
      url = new URL(request.url);
    const body = request.method !== "GET" ? await request.text() : "";
    if (url.hostname === "test-isolated.workers.dev") {
      assert.equal(
        request.headers.get("authorization"),
        "Bearer local-test-only",
      );
      const result = bridge(JSON.parse(body));
      return Response.json(result.body, { status: result.status });
    }
    if (url.hostname === "api.retellai.com") {
      assert.equal(
        request.headers.get("authorization"),
        "Bearer fake-retell-key",
      );
      if (url.pathname === "/v3/list-calls") {
        const q = JSON.parse(body);
        assert.equal(q.filter_criteria.agent[0].agent_id, config.agent);
        const call = { call_id:"usage-good", call_type:"phone_call", agent_id:config.agent, call_status:"ended", duration_ms:90000, call_cost:{combined_cost:12.5}, start_timestamp:Date.now()-3600000 };
        return Response.json(q.pagination_key ?
          {has_more:false,items:[call, {...call,call_id:"usage-web",call_type:"web_call",duration_ms:30000,call_cost:undefined}, {...call,call_id:"other",agent_id:"other-agent"}]} :
          {has_more:true,pagination_key:"next",items:[call]});
      }
      if (url.pathname.startsWith("/v2/get-call/"))
        return Response.json({
          ...providerCall,
          call_id: url.pathname.split("/").at(-1),
        });
      if (url.pathname.startsWith("/get-agent/"))
        return Response.json({
          agent_id: config.agent,
          response_engine: { type: "retell-llm", llm_id: config.llm },
          voice_id: profile.voice,
        });
      if (url.pathname.startsWith("/get-retell-llm/"))
        return Response.json({ llm_id: config.llm });
      if (url.pathname.startsWith("/get-phone-number/"))
        return Response.json({
          phone_number: phone,
          inbound_agents: [{ agent_id: config.agent, weight: 1 }],
        });
      assert.fail("Unexpected Retell request " + url.pathname);
    }
    if (url.hostname === "api.twilio.com") {
      if (request.method === "POST" && url.pathname.endsWith("/Messages.json")) {
        const form = new URLSearchParams(body);
        assert.equal(form.get("To"), "+15550100002");
        assert.equal(form.get("From"), phone);
        assert.match(form.get("Body"), /Appointment confirmed at Test Clinic/);
        smsWrites++;
        if (lostSms) throw Error("ambiguous SMS");
        return Response.json({sid:"SM"+"0".repeat(32), status:"queued"}, {status:201});
      }
      assert.equal(url.searchParams.get("PhoneNumber"), phone);
      return Response.json({
        incoming_phone_numbers: [
          {
            phone_number: phone,
            capabilities: { voice: true, sms: true },
            trunk_sid: trunk,
          },
        ],
      });
    }
    if (url.hostname === "trunking.twilio.com")
      return Response.json(
        url.pathname.endsWith("/OriginationUrls")
          ? {
              origination_urls: [
                { enabled: true, sip_url: "sip:sip.retellai.com" },
              ],
            }
          : { domain_name: "test.pstn.twilio.com" },
      );
    if (url.hostname === "oauth2.googleapis.com")
      return Response.json({ access_token: "fake-access" });
    if (url.hostname === "www.googleapis.com") {
      assert.equal(request.headers.get("authorization"), "Bearer fake-access");
      if (url.pathname.endsWith("/freeBusy"))
        return Response.json({
          calendars: {
            primary: {
              busy: [...events.values()].filter(e => e.status === "confirmed").map((e) => ({
                start: e.start.dateTime,
                end: e.end.dateTime,
              })),
            },
          },
        });
      if (request.method === "POST" && url.pathname.endsWith("/events")) {
        writes++;
        const event = {
          ...JSON.parse(body),
          status: "confirmed",
          etag: '"fixture"',
        };
        events.set(event.id, event);
        if (lostResponse) throw Error("lost provider response");
        return Response.json(event);
      }
      const found = events.get(url.pathname.split("/").at(-1));
      if (found && ["PATCH","DELETE"].includes(request.method)) {
        assert.equal(request.headers.get("if-match"), found.etag);
        if (request.method === "DELETE") {
          changes++;
          events.set(found.id,{...found,status:"cancelled"});
          return new Response(null,{status:204});
        }
        const patch = JSON.parse(body);
        if (patch.attendees) {
          emailWrites++;
          assert.equal(url.searchParams.get("sendUpdates"),"all");
        } else {
          changes++;
          if (loseChangeBeforeWrite) throw Error("lost request");
        }
        const updated = {...found,...patch,etag:'"updated"'};
        events.set(found.id,updated);
        if (lostResponse && patch.start) throw Error("lost response after update");
        return Response.json(updated);
      }
      return found ? Response.json(found) : Response.json({}, { status: 404 });
    }
    assert.fail("Unexpected network call: " + url.hostname);
  });
  const post = async (
    op,
    fields = {},
    token = session,
    requestOrigin = origin,
  ) => {
    const r = await portal(
      new NextRequest(origin + "/api/portal", {
        method: "POST",
        headers: {
          origin: requestOrigin,
          "content-type": "application/json",
          cookie: "__Host-sara=" + token,
        },
        body: JSON.stringify({ op, revision: 0, ...fields }),
      }),
    );
    return { status: r.status, data: await r.json() };
  };
  const invoke = async (
    name,
    args = {},
    call = providerCall,
    key = mac("tools:" + id),
    tenant = id,
  ) => {
    const r = await tool(
      new Request(origin + "/api/portal/tools", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-sara-tenant": tenant,
          "x-sara-key": key,
        },
        body: JSON.stringify({ name, args, call }),
      }),
    );
    return { status: r.status, data: await r.json() };
  };
  assert.equal(
    (await post("health", {}, session, "https://evil.invalid")).status,
    403,
  );
  assert.equal((await post("health", {}, "wrong")).status, 401);
  const health = await post("health");
  assert.equal(health.status, 200);
  assert.equal(health.data.checks.filter((c) => c.status === "pass").length, 3);
  assert.equal(writes, 0);
  const verify = await post("twilio", {
    sid,
    token: "c".repeat(32),
    number: phone,
  });
  assert.equal(verify.status, 200);
  assert.deepEqual(verify.data.numbers, [phone]);
  assert.equal(
    (
      await post("activate", {
        sid,
        token: "c".repeat(32),
        number: phone,
        revision: 1,
        acceptCharges: true,
      })
    ).status,
    403,
  );
  assert.equal(
    (await invoke("availability", {}, providerCall, "0".repeat(64))).status,
    403,
  );
  assert.equal(
    (await invoke("availability", {}, providerCall, mac("tools:" + id), other))
      .status,
    403,
  );
  assert.equal(
    (
      await invoke(
        "availability",
        {},
        { ...providerCall, direction: "outbound" },
      )
    ).status,
    403,
  );
  providerCall = { ...providerCall, call_status: "ended" };
  assert.equal((await invoke("availability")).status, 403);
  providerCall = { ...providerCall, call_status: "ongoing" };
  const availability = await invoke("availability");
  assert.equal(availability.status, 200);
  assert.ok(availability.data.slots.length);
  const slot = availability.data.slots[0].slot;
  const args = {
    slot,
    name: "Test Caller",
    phone: "+15550100002",
    confirmed: true,
  };
  assert.equal(
    (await invoke("book", { ...args, confirmed: false })).data.confirmed,
    false,
  );
  assert.equal(writes, 0);
  lostResponse = true;
  const booked = await invoke("book", args);
  assert.deepEqual(booked.data, { confirmed: true, slot });
  assert.deepEqual((await invoke("book", args)).data, {
    confirmed: true,
    slot,
  });
  assert.equal(writes, 1);
  assert.equal(
    bridge({ action: "snapshot" }).body.bookings[0].state,
    "confirmed",
  );
  assert.ok(
    !(await invoke("availability")).data.slots.some((x) => x.slot === slot),
  );
  const second = { ...providerCall, call_id: "call-rival" };
  assert.equal((await invoke("book", args, second)).data.status, "unavailable");
  assert.equal(writes, 1);
  assert.equal((await post("availability", { revision: 1 })).status, 200);
  assert.ok(candidates(profile).includes(slot));
  const staff = (op, fields = {}, token = session) => post(op, {revision:1,...fields}, token);
  const list = await staff("booking_list");
  assert.equal(list.status, 200);
  const ref = list.data.bookings[0].ref;
  assert.equal(list.data.bookings[0].calendarKey, undefined);
  assert.deepEqual((await post("booking_list", {}, "other")).data.bookings, []);
  assert.equal((await post("manage_booking", {ref, action:"cancel",confirmed:true}, "other")).status,404);
  assert.equal((await staff("manage_booking",{ref,action:"cancel"})).status,400);
  const newSlot = (await invoke("availability")).data.slots[0].slot;
  // A write that fails before any provider mutation holds both slots and never
  // reissues automatically. A later provider read-back reconciles it.
  loseChangeBeforeWrite = true;
  const uncertain = await staff("manage_booking",{ref,action:"reschedule",slot:newSlot,confirmed:true});
  assert.equal(uncertain.data.status,"review");
  assert.equal(changes,1);
  const blocked = (await invoke("availability")).data.slots.map(x=>x.slot);
  assert.ok(!blocked.includes(newSlot) && !blocked.includes(slot));
  assert.equal((await staff("manage_booking",{ref,action:"cancel",confirmed:true})).status,409);
  assert.equal((await staff("manage_booking",{ref,action:"reschedule",slot:newSlot,confirmed:true})).data.status,"review");
  assert.equal(changes,1);
  // External verification shows the originally requested change took effect.
  const moved = events.get(ref);
  events.set(ref,{...moved,start:{dateTime:new Date(newSlot*1000).toISOString()},end:{dateTime:new Date((newSlot+1800)*1000).toISOString()}});
  assert.equal((await staff("manage_booking",{ref,action:"reschedule",slot:newSlot,confirmed:true})).data.status,"done");
  assert.equal((await staff("booking_list")).data.bookings[0].slot,newSlot);
  assert.ok((await invoke("availability")).data.slots.some(x=>x.slot===slot));
  const preview = await staff("notification_preview",{ref});
  assert.equal(preview.data.enabled,false);
  assert.equal(preview.data.smsAvailable,true);
  const consent = {ref,consent:true,acceptCharges:true};
  const email = {...consent,channel:"email",email:"test@example.invalid"};
  assert.equal((await staff("notify",email)).status,403);
  process.env.SARA_ALLOW_NOTIFICATIONS="yes";
  t.after(()=>delete process.env.SARA_ALLOW_NOTIFICATIONS);
  assert.equal((await staff("notify",{...email,consent:false})).status,403);
  assert.equal((await staff("notify",email)).data.status,"accepted");
  assert.equal(emailWrites,1);
  assert.equal((await staff("notify",email)).status,409);
  assert.equal(emailWrites,1);
  lostSms = true;
  const sms = {...consent,channel:"sms",sid,token:"c".repeat(32),number:phone};
  assert.equal((await staff("notify",sms)).data.status,"review");
  assert.equal((await staff("notify",sms)).status,409);
  assert.equal(smsWrites,1);
  const cancelled = await staff("manage_booking",{ref,action:"cancel",confirmed:true});
  assert.equal(cancelled.data.status,"done");
  assert.equal((await staff("booking_list")).data.bookings.length,0);
  assert.equal((await invoke("book",args)).data.status,"review");
  assert.equal(writes,1);
  const usage = await staff("usage",{days:7});
  assert.equal(usage.status,200);
  assert.equal(usage.data.calls,2);
  assert.equal(usage.data.durationMs,120000);
  assert.equal(usage.data.costCents,12.5);
  assert.equal(usage.data.missingCost,1);
  assert.equal(usage.data.booking.cancelled,1);
  assert.equal(usage.data.booking.rescheduled,1);
  assert.equal(usage.data.booking.accepted,1);
  assert.equal(usage.data.complete,true);
});

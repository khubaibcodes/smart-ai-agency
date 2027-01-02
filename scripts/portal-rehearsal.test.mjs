import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { timingSafeEqual } from "node:crypto";
import vm from "node:vm";
import ts from "typescript";
import { EventEmitter } from "eventemitter3";
import { z } from "zod";

// Execute the actual route and helpers with no fetch, ambient env or provider SDK.
// Only the explicit mock dependencies below are reachable.
function fixture() {
  const first = "a".repeat(32),
    second = "b".repeat(32);
  const rows = [first, second].map((tenant, i) => ({
    tenant,
    calendar: "demo" + i + "@group.calendar.google.com",
    browser: { agent: "agent_demo" + i, version: 2 },
  }));
  const env = {};
  const context = vm.createContext({
    process: { env },
    URLSearchParams,
    AbortController,
    setTimeout,
    clearTimeout,
    Buffer,
    Date: class extends Date {
      static now() {
        return Date.UTC(2026, 0, 4, 12);
      }
    },
  });
  function load(path, modules) {
    const source = readFileSync(new URL("../" + path, import.meta.url), "utf8");
    const js = ts.transpileModule(source, {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS,
      },
    }).outputText;
    const exports = {};
    vm.runInContext("(function(exports,require){" + js + "\n})", context)(
      exports,
      (name) => {
        if (!Object.hasOwn(modules, name))
          throw Error("Unexpected import " + name);
        return modules[name];
      },
    );
    return exports;
  }
  const profile = load("lib/portal/profile.ts", { zod: { z } });
  const accounts = rows.map((r, i) => {
    const p = {
      ...profile.empty,
      business: "Demo",
      industry: "Plumbing",
      services: "Repairs",
      voice: "sample",
    };
    return {
      id: r.tenant,
      revision: 7,
      c: {
        profile: p,
        synced: profile.agentSnapshot(p),
        voices: [{ id: "sample", gender: "female" }],
        agent: r.browser.agent,
        llm: "mock",
        retell: "mock",
        refresh: "fixture" + i,
      },
    };
  });
  const calls = [];
  const state = {
    rows,
    env,
    accounts,
    calls,
    busy: [],
    response: undefined,
    fail: false,
  };
  class Problem extends Error {
    constructor(message, status) {
      super(message);
      this.status = status;
    }
  }
  const server = {
    Problem,
    origin: "https://portal.test",
    session(req) {
      if (!req.user) throw new Problem("Missing", 401);
      return req.user;
    },
    async account(auth) {
      assert.deepEqual(Object.keys(auth), ["session"]);
      const a = accounts[auth.session - 1];
      if (!a) throw new Problem("Expired", 401);
      return a;
    },
    json: (body, status = 200) => ({
      body: JSON.parse(JSON.stringify(body)),
      status,
    }),
    failure: (e) => ({
      body: { error: e instanceof Problem ? e.message : "Failure" },
      status: e.status || 502,
    }),
    async external(url, init) {
      calls.push(url);
      if (state.fail) throw Error("private upstream detail");
      if (url === "https://oauth2.googleapis.com/token") {
        const index = accounts.findIndex(
          (a) => a.c.refresh === init.body.get("refresh_token"),
        );
        assert(index >= 0);
        return { access_token: "mock" + index };
      }
      assert.equal(url, "https://www.googleapis.com/calendar/v3/freeBusy");
      const index = Number(init.headers.Authorization.slice(-1));
      const id = rows[index].calendar;
      assert.deepEqual(JSON.parse(init.body).items, [{ id }]);
      state.lastCalendar = id;
      return state.response ?? { calendars: { [id]: { busy: state.busy } } };
    },
  };
  const calendar = load("lib/portal/calendar.ts", { "./server": server, "node:crypto": {}, "./booking": load("lib/portal/booking.ts", {}) });
  const helpers = load("lib/portal/rehearsal.ts", {
    "server-only": {},
    zod: { z },
    "./server": server,
    "./calendar": calendar,
    "./profile": profile,
  });
  const now = Date.UTC(2026, 0, 4, 12);
  state.approval = {
    id: "trial",
    tenant: first,
    agent: rows[0].browser.agent,
    version: 2,
    revision: 7,
    start: now / 1000 - 1,
    end: now / 1000 + 300,
  };
  state.arm = () => {
    env.SARA_BROWSER_ISSUANCE = "yes";
    env.SARA_VOICE_APPROVAL = JSON.stringify(state.approval);
  };
  state.grant = {
    call_id: "demo",
    access_token: "mock",
    transport: "gateway",
    ice_servers: [],
    expires_at: now + 30000,
    other: "private",
  };
  state.attempts = [];
  state.requests = [];
  server.db = async (op, d) => {
    assert.equal(op, "reserve_voice");
    assert.equal(d.tenant, first);
    assert.equal(d.session, 1);
    assert.equal(d.revision, 7);
    if (state.attempts.length) throw new Problem("used", 429);
    state.attempts.push(d);
    return { reserved: !state.deny };
  };
  const voice = load("lib/portal/voice-session.ts", {
    "server-only": {},
    zod: { z },
    "./server": server,
    "./rehearsal": helpers,
    "./providers": {
      client: () => ({
        call: {
          createWebCall: async (plan) => {
            state.requests.push(plan);
            if (state.fail) throw Error("private detail");
            return state.grant;
          },
        },
      }),
    },
  });
  state.load = load;
  state.begin = load("app/portal/browser-test.ts", {}).beginTest;
  const route = load("app/api/portal/rehearsal/route.ts", {
    zod: { z },
    "@/lib/portal/server": server,
    "@/lib/portal/rehearsal": helpers,
    "@/lib/portal/voice-session": voice,
  });
  state.inbound = load("app/api/portal/tools/route.ts", {
    "node:crypto": { timingSafeEqual },
    zod: { z },
    "@/lib/portal/profile": profile,
    "@/lib/portal/calendar": calendar,
    "@/lib/portal/server": {
      ...server,
      mac: () => "0".repeat(64),
      account: async () => accounts[0],
    },
  }).POST;
  state.plan = helpers.browserPlan;
  state.enable = () => {
    env.SARA_BROWSER_PREFLIGHT = "yes";
    env.SARA_CALENDAR_REHEARSAL = "yes";
    env.SARA_TEST_BINDINGS = JSON.stringify(rows);
  };
  state.post = (op, data = {}, user = 1, options = {}) =>
    route.POST({
      user,
      headers: new Headers({
        origin: server.origin,
        "content-type": "application/json",
      }),
      nextUrl: { search: "" },
      text: async () => JSON.stringify({ op, revision: 7, ...data }),
      ...options,
    });
  return state;
}

test("disabled by default and independently gated", async () => {
  const f = fixture();
  for (const op of ["prepare", "availability"])
    assert.equal((await f.post(op)).status, 404);
  f.enable();
  delete f.env.SARA_BROWSER_PREFLIGHT;
  assert.equal((await f.post("prepare")).status, 404);
  f.env.SARA_BROWSER_PREFLIGHT = "yes";
  delete f.env.SARA_CALENDAR_REHEARSAL;
  assert.equal((await f.post("availability")).status, 404);
  assert.deepEqual(f.calls, []);
});

test("rejects absent or expired sessions, wrong origin, malformed and stale requests", async () => {
  const f = fixture();
  f.enable();
  for (const op of ["prepare", "availability"]) {
    for (const user of [0, 3])
      assert.equal((await f.post(op, {}, user)).status, 401);
    assert.equal((await f.post(op, { revision: 6 })).status, 409);
    assert.equal(
      (
        await f.post(op, {}, 1, {
          headers: new Headers({
            "content-type": "application/json",
            origin: "https://outside.test",
          }),
        })
      ).status,
      403,
    );
    assert.equal(
      (await f.post(op, {}, 1, { text: async () => "{!" })).status,
      400,
    );
    assert.equal(
      (await f.post(op, {}, 1, { text: async () => " ".repeat(1025) })).status,
      413,
    );
    assert.equal(
      (await f.post(op, {}, 1, { nextUrl: { search: "?tenant=x" } })).status,
      403,
    );
  }
  assert.deepEqual(f.calls, []);
});

test("clients cannot supply another account, calendar, agent, version or overrides", async () => {
  const f = fixture();
  f.enable();
  for (const op of ["prepare", "availability", "simulate"]) {
    for (const key of [
      "tenant",
      "id",
      "session",
      "calendar",
      "agent_id",
      "agent",
      "agent_version",
      "agent_override",
      "metadata",
    ]) {
      assert.equal(
        (
          await f.post(op, {
            ...(op === "simulate" ? { slot: 1, confirmed: true } : {}),
            [key]: "other",
          })
        ).status,
        400,
      );
    }
  }
  assert.deepEqual(f.calls, []);
});

test("missing, invalid, primary and shared bindings fail closed", async () => {
  const f = fixture();
  f.enable();
  const [a, b] = f.rows;
  for (const binding of [
    "{",
    "[]",
    ...[
      [b],
      [a, a],
      [{ ...a, calendar: "primary" }],
      [a, { ...b, calendar: a.calendar }],
      [a, { ...b, browser: a.browser }],
    ].map((x) => JSON.stringify(x)),
  ]) {
    f.env.SARA_TEST_BINDINGS = binding;
    for (const op of ["prepare", "availability"])
      assert.equal((await f.post(op)).status, 403);
  }
  assert.deepEqual(f.calls, []);
});

test("preflight pins the synced tenant agent/version, suppresses tools and exposes no grant", async () => {
  const f = fixture();
  f.enable();
  for (const [i, a] of f.accounts.entries()) {
    const plan = f.plan(a);
    assert.equal(plan.agent_id, f.rows[i].browser.agent);
    assert.equal(plan.agent_version, 2);
    assert.equal(plan.agent_override.retell_llm.general_tools.length, 0);
    assert.deepEqual((await f.post("prepare", {}, i + 1)).body, {
      prepared: true,
      callStarted: false,
      maxDurationMs: 60000,
    });
  }
  for (const [change, status] of [
    [{ agent: "agent_demo1" }, 403],
    [{ phone: "linked" }, 403],
    [{ synced: "outdated" }, 409],
    [{ retell: null }, 409],
    [{ voices: [] }, 409],
  ]) {
    const saved = f.accounts[0].c;
    f.accounts[0].c = { ...saved, ...change };
    assert.equal((await f.post("prepare")).status, status);
    f.accounts[0].c = saved;
  }
  assert.deepEqual(f.calls, []);
});

test("each tenant reads only its assigned calendar and simulation never writes", async () => {
  const f = fixture();
  f.enable();
  for (const user of [1, 2]) {
    const { body } = await f.post("availability", {}, user);
    assert.equal(f.lastCalendar, f.rows[user - 1].calendar);
    const slot = body.slots[0];
    assert.equal(
      (await f.post("simulate", { slot, confirmed: false }, user)).status,
      400,
    );
    assert.equal(
      (await f.post("simulate", { slot: 1, confirmed: true }, user)).status,
      409,
    );
    const result = await f.post("simulate", { slot, confirmed: true }, user);
    assert.equal(result.body.booked, false);
    assert.equal(result.body.available, true);
    assert.equal(result.body.simulation, true);
    assert.equal(f.lastCalendar, f.rows[user - 1].calendar);
  }
  assert.equal(f.calls.length, 8);
});

test("rechecks conflicts and rejects malformed free/busy, disconnected or failed providers", async () => {
  const f = fixture();
  f.enable();
  const slot = (await f.post("availability")).body.slots[0];
  f.busy = [
    {
      start: new Date(slot * 1000).toISOString(),
      end: new Date((slot + 900) * 1000).toISOString(),
    },
  ];
  assert.equal(
    (await f.post("simulate", { slot, confirmed: true })).status,
    409,
  );
  for (const item of [
    { errors: [{}], busy: [] },
    { busy: [{ start: "bad", end: "bad" }] },
    {},
  ]) {
    f.response = { calendars: { [f.rows[0].calendar]: item } };
    assert.equal((await f.post("availability")).status, 502);
  }
  f.fail = true;
  const result = await f.post("availability");
  assert.equal(result.status, 502);
  assert(!JSON.stringify(result).includes("private upstream detail"));
  delete f.accounts[0].c.refresh;
  assert.equal((await f.post("availability")).status, 409);
});

test("inbound endpoint rejects browser sessions and mismatched call details", async () => {
  const f = fixture();
  f.enable();
  const a = f.accounts[0];
  a.c.phone = "fixture-line";
  a.c.profile.booking = true;
  a.c.synced = JSON.stringify(a.c.profile);
  const base = {
    agent_id: a.c.agent,
    to_number: a.c.phone,
    direction: "inbound",
    call_id: "fixture",
  };
  const headers = { "x-sara-tenant": a.id, "x-sara-key": "0".repeat(64) };
  const invoke = (h, call) =>
    f.inbound({
      headers: new Headers(h),
      json: async () => ({ name: "availability", call }),
    });
  assert.equal((await invoke({}, base)).status, 403);
  for (const change of [
    { direction: "web" },
    { agent_id: "another" },
    { to_number: "other" },
    { call_id: null },
  ]) {
    assert.equal((await invoke(headers, { ...base, ...change })).status, 403);
  }
  assert.deepEqual(f.calls, []);
});

const issue = { consent: true, approval: "trial" };
test("issuance requires independent enablement, consent and a current approved tenant", async () => {
  const f = fixture();
  f.enable();
  assert.equal((await f.post("issue", issue)).status, 403);
  f.arm();
  assert.equal((await f.post("issue", issue, 0)).status, 401);
  assert.equal((await f.post("issue", issue, 2)).status, 403);
  assert.equal(
    (await f.post("issue", { ...issue, consent: false })).status,
    400,
  );
  assert.equal(
    (await f.post("issue", { ...issue, agent_id: "another" })).status,
    400,
  );
  assert.equal(
    (await f.post("issue", { ...issue, approval: "old" })).status,
    403,
  );
  for (const patch of [
    { agent: "other" },
    { version: 3 },
    { revision: 8 },
    { end: 1 },
    { end: f.approval.start + 90 },
    { end: f.approval.start + 601 },
  ]) {
    f.env.SARA_VOICE_APPROVAL = JSON.stringify({ ...f.approval, ...patch });
    assert.equal((await f.post("issue", issue)).status, 403);
  }
  assert.equal(f.attempts.length, 0);
  assert.equal(f.requests.length, 0);
});
test("atomic reservation precedes the pinned call and concurrent replay fails", async () => {
  const f = fixture();
  f.enable();
  f.arm();
  assert.equal((await f.post("prepare")).body.approval, "trial");
  const pair = await Promise.all([
    f.post("issue", issue),
    f.post("issue", issue),
  ]);
  assert.deepEqual(pair.map((r) => r.status).sort(), [200, 429]);
  const success = pair.find((r) => r.status === 200);
  assert.deepEqual(Object.keys(success.body).sort(), [
    "accessToken",
    "callId",
    "expiresAt",
    "iceServers",
    "transport",
  ]);
  assert.equal(f.requests.length, 1);
  assert.equal(f.requests[0].agent_id, f.rows[0].browser.agent);
  assert.equal(f.requests[0].agent_override.agent.max_call_duration_ms, 60000);
  assert.equal(f.requests[0].agent_override.retell_llm.general_tools.length, 0);
});
test("ambiguous reservations, upstream errors and invalid grants never retry", async () => {
  for (const mode of [
    "deny",
    "fail",
    "expired",
    "long",
    "transport",
    "malformed",
  ]) {
    const f = fixture();
    f.enable();
    f.arm();
    if (mode === "expired") f.grant.expires_at -= 40000;
    if (mode === "long") f.grant.expires_at += 120000;
    if (mode === "transport") f.grant.transport = "other";
    if (mode === "malformed") delete f.grant.call_id;
    f[mode] = true;
    const r = await f.post("issue", issue);
    assert.equal(r.status, mode === "deny" ? 503 : 502);
    assert(!JSON.stringify(r).includes("private"));
    assert.equal((await f.post("issue", issue)).status, 429);
    assert.equal(f.requests.length, mode === "deny" ? 0 : 1);
  }
});

const browserApproval = {
  prepared: true, callStarted: false, maxDurationMs: 60000, approval: "trial",
};

test("changed, expired or unsafe approval stops before microphone and issuance", async () => {
  const f = fixture();
  for (const patch of [
    { approval: "replacement" }, { approval: undefined }, { prepared: false },
    { maxDurationMs: 61000 }, { callStarted: true }, { approval: " " },
  ]) {
    const steps = [];
    const stop = f.begin(7, "trial", (_, done) => {
      if (done) steps.push("done");
    }, {
      load: async () => class {},
      post: async ({ op }) => {
        steps.push(op);
        return { ...browserApproval, ...patch };
      },
      microphone: async () => { steps.push("mic"); throw Error(); },
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(steps, ["prepare", "done"]);
    stop();
  }
});

test("browser requires SDK, microphone, valid session and cleans up once", async () => {
  for (const mode of ["absent", "denied", "expired", "malformed", "lost", "ok", "cancel"]) {
    const f = fixture();
    const events = [],
      handlers = {};
    let release;
    const until = () => new Promise((resolve) => setImmediate(resolve));
    const stop = f.begin(
      7,
      "trial",
      (_, done) => {
        if (done) events.push("done");
      },
      {
        load: async () =>
          mode === "absent"
            ? null
            : class {
                on(key, fn) {
                  handlers[key] = fn;
                }
                async startCall(config) {
                  assert.equal(config.callId, "sample");
                  events.push("start");
                }
                stopCall() {
                  events.push("stop");
                }
              },
        microphone: async () => {
          if (mode === "denied") throw Error();
          return {
            getTracks: () => [
              {
                stop() {
                  events.push("released");
                },
              },
            ],
          };
        },
        async post({ op }) {
          events.push(op);
          if (op === "prepare") return browserApproval;
          if (mode === "lost") throw Error("simulated disconnect");
          if (mode === "cancel")
            await new Promise((resolve) => {
              release = resolve;
            });
          return {
            accessToken: "mock",
            callId: "sample",
            iceServers: [],
            transport: "gateway",
            expiresAt: mode === "expired" ? 1 : mode === "malformed" ? "invalid" : f.grant.expires_at,
          };
        },
      },
      () => events.push("issuing"),
    );
    await until();
    if (mode === "ok") handlers.call_ended();
    stop();
    release?.();
    await until();
    assert.equal(events.filter((x) => x === "done").length, 1);
    assert.equal(events.includes("start"), mode === "ok");
    assert.equal(
      events.includes("issue"),
      !["absent", "denied"].includes(mode),
    );
    assert.equal(events.includes("released"), events.includes("issue"));
    assert.equal(events.filter(x => x === "issuing").length, events.includes("issue") ? 1 : 0);
    if (events.includes("issue")) assert.ok(events.indexOf("issuing") < events.indexOf("issue"));
    assert.equal(
      events.filter((x) => x === "stop").length,
      events.includes("issue") ? 1 : 0,
    );
  }
});

test("installed Retell adapter joins a simulated gateway, resumes audio and closes once", async () => {
  const f = fixture();
  f.enable();
  f.arm();
  const calls = [];
  let events;
  // Load only the official adapter. The actual transport cannot be imported in this VM.
  const sdk = f.load(
    "node_modules/retell-client-js-sdk/src/legacy/retell-web-client.ts",
    {
      eventemitter3: { EventEmitter },
      "../gateway-transport": {
        GatewayTransport: class {
          constructor(options) {
            assert.equal(options.callId, "demo");
            assert.equal(options.transport, "gateway");
            assert.equal(options.accessToken, "mock");
            assert(!("agent_id" in options));
          }
          async connect(handlers) {
            events = handlers;
            handlers.onConnected();
            handlers.onCallReady(null);
          }
          async resumeAudioPlayback() {
            calls.push("play");
          }
          close() {
            calls.push("closed");
          }
        },
      },
    },
  );
  let resume;
  const stop = f.begin(
    7,
    "trial",
    (_, done, play) => {
      if (play) resume = play;
      if (done) calls.push("finished");
    },
    {
      load: async () => sdk.RetellWebClient,
      post: async ({ op, ...body }) => {
        const response = await f.post(op, body);
        assert.equal(response.status, 200);
        return response.body;
      },
      microphone: async () => ({
        getTracks: () => [
          {
            stop() {
              calls.push("released");
            },
          },
        ],
      }),
    },
  );
  try {
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(f.requests.length, 1);
    assert.equal(typeof resume, "function");
    resume();
    await new Promise((resolve) => setImmediate(resolve));
    events.onDisconnected();
    stop();
    assert.deepEqual(calls, ["released", "play", "closed", "finished"]);
  } finally {
    stop();
  }
});

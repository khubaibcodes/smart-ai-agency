import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { registerHooks } from "node:module";
import test from "node:test";

// Run the real calendar adapter with an in-memory bridge and fake Google responses.
// No network or real credentials are used. Only the server-only module is replaced.
const calendarUrl = new URL("../lib/portal/calendar.ts", import.meta.url).href;
const bridgeUrl =
  "data:text/javascript," +
  encodeURIComponent(`
  export const origin = "https://test.invalid";
  export class Problem extends Error {
    constructor(message, status = 400) { super(message); this.status = status; }
  }
  export const db = (...args) => globalThis.saraCalendarTest.db(...args);
  export const external = (...args) => globalThis.saraCalendarTest.external(...args);
  export const mac = (value) => globalThis.saraCalendarTest.mac(value);
`);
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL === calendarUrl) {
      if (specifier === "./server")
        return { url: bridgeUrl, shortCircuit: true };
      if (specifier === "./booking") return next("./booking.ts", context);
      if (specifier === "../sara-deployment") return next("../sara-deployment.ts", context);
    }
    return next(specifier, context);
  },
});
const { calendar, candidates } = await import(calendarUrl);
hooks.deregister();
const profile = {
  zone: "Pacific/Auckland",
  days: [1, 2, 3, 4, 5],
  start: 9,
  end: 17,
  duration: 30,
};
const account = { id: "test-tenant", c: { refresh: "fake-calendar" } };
const mac = (value) => createHash("sha256").update(value).digest("hex");

function fixture(t) {
  const rows = new Map(),
    events = new Map();
  let busy = [],
    responseStatus = 200,
    loseResponse = false,
    previewTimeout = false,
    writes = 0;
  globalThis.saraCalendarTest = {
    mac,
    async external(url) {
      if (url.includes("oauth2")) return { access_token: "fake-access-token" };
      if (url.endsWith("/freeBusy")) {
        if (previewTimeout) throw Error("provider timeout");
        return { calendars: { primary: { busy } } };
      }
      const event = events.get(url.split("/").at(-1));
      if (!event) throw Error("not found");
      return event;
    },
    async db(op, fields) {
      const r = rows.get(fields.ref);
      if (op === "booking_lookup") return { booking: r ?? null };
      if (op === "booking_reserved") return { reserved: [...rows.values()] };
      if (op === "booking_reserve") {
        assert.equal("name" in fields, false);
        assert.equal("phone" in fields, false);
        rows.set(fields.ref, { ...fields, state: "checking" });
      } else if (op === "booking_begin") {
        assert.equal(r.attempt, fields.attempt);
        assert.equal(r.state, "checking");
        r.state = "pending";
      } else if (op === "booking_confirm") {
        assert.equal(r.attempt, fields.attempt);
        r.state = "confirmed";
      } else if (op === "booking_release") {
        assert.equal(r.attempt, fields.attempt);
        rows.delete(fields.ref);
      } else {
        throw Error("unexpected operation");
      }
      return {};
    },
  };
  t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.match(
      url,
      /googleapis\.com\/calendar\/v3\/calendars\/primary\/events$/,
    );
    assert.equal(init.method, "POST");
    writes++;
    if (responseStatus !== 200)
      return new Response("{}", { status: responseStatus });
    const body = JSON.parse(init.body);
    const event = { ...body, status: "confirmed" };
    assert.equal(body.visibility, "private");
    assert.match(body.id, /^[a-f0-9]{64}$/);
    events.set(body.id, event);
    if (loseResponse) throw Error("timeout after write");
    return Response.json(event);
  });
  t.after(() => {
    delete globalThis.saraCalendarTest;
  });
  return {
    rows,
    events,
    writes: () => writes,
    setBusy: (v) => {
      busy = v;
    },
    setStatus: (v) => {
      responseStatus = v;
    },
    loseResponse: () => {
      loseResponse = true;
    },
    failPreview: () => {
      previewTimeout = true;
    },
  };
}
test("Auckland schedule uses local opening hours even when UTC date differs", () => {
  const slots = candidates(profile, Date.parse("2026-12-20T18:00:00Z"));
  assert.equal(
    new Date(slots[0] * 1000).toISOString(),
    "2026-12-20T20:00:00.000Z",
  );
  const winter = candidates(profile, Date.parse("2026-07-05T18:00:00Z"));
  assert.equal(
    new Date(winter[0] * 1000).toISOString(),
    "2026-07-05T21:00:00.000Z",
  );
});
test("calendar preview combines provider busy times and unconfirmed reservations", async (t) => {
  const f = fixture(t);
  const [first, second, third] = candidates(profile);
  f.setBusy([
    {
      start: new Date(first * 1000).toISOString(),
      end: new Date((first + 1800) * 1000).toISOString(),
    },
  ]);
  f.rows.set("pending", {
    slot: second,
    end: second + 1800,
    ref: "pending",
    state: "pending",
  });
  const result = await calendar(account, profile, undefined, true);
  assert.equal(result.slots[0].slot, third);
  assert.equal(result.unconfirmed, 1);
  assert.equal(result.reviewTimes.length, 1);
  assert.equal(f.writes(), 0);
});
test("actual adapter releases reservation on free/busy timeout", async (t) => {
  const f = fixture(t);
  f.failPreview();
  const result = await calendar(account, profile, {
    slot: candidates(profile)[0],
    ref: "call",
    name: "Test",
    phone: "0000000",
  });
  assert.equal(result.status, "retry");
  assert.equal(f.rows.size, 0);
  assert.equal(f.writes(), 0);
});
test("actual adapter distinguishes definite HTTP failures from unknown writes", async (t) => {
  const f = fixture(t);
  const book = {
    slot: candidates(profile)[0],
    ref: "call",
    name: "Test",
    phone: "0000000",
  };
  f.setStatus(403);
  assert.equal((await calendar(account, profile, book)).status, "retry");
  assert.equal(f.rows.size, 0);
  f.setStatus(500);
  assert.equal((await calendar(account, profile, book)).status, "review");
  assert.equal(f.rows.size, 1);
  assert.equal((await calendar(account, profile, book)).status, "review");
  assert.equal(f.writes(), 2);
});
test("actual adapter verifies Google event after lost response", async (t) => {
  const f = fixture(t);
  f.loseResponse();
  const book = {
    slot: candidates(profile)[0],
    ref: "call",
    name: "Test",
    phone: "0000000",
  };
  assert.deepEqual(await calendar(account, profile, book), {
    confirmed: true,
    slot: book.slot,
  });
  assert.deepEqual(await calendar(account, profile, book), {
    confirmed: true,
    slot: book.slot,
  });
  assert.equal(f.writes(), 1);
  assert.equal(f.events.size, 1);
});

test("signed-in preview reconciles matching events without a calendar write", async (t) => {
  const f = fixture(t);
  const slot = candidates(profile)[0],
    end = slot + 1800;
  const ref = mac("test-tenant:call");
  f.rows.set(ref, {
    slot,
    end,
    ref,
    attempt: "attempt",
    state: "pending",
    calendarKey: mac("calendar:test-tenant:fake-calendar"),
  });
  f.events.set(ref, {
    id: ref,
    status: "confirmed",
    start: { dateTime: new Date(slot * 1000).toISOString() },
    end: { dateTime: new Date(end * 1000).toISOString() },
  });
  const result = await calendar(account, profile, undefined, true);
  assert.equal(f.rows.get(ref).state, "confirmed");
  assert.equal(result.unconfirmed, 0);
  assert.equal(
    result.slots.some((s) => s.slot === slot),
    false,
  );
  assert.equal(f.writes(), 0);
});

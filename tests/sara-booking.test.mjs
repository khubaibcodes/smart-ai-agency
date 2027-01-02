import assert from "node:assert/strict";
import test from "node:test";
import {
  bookAppointment,
  isFree,
  matchesEvent,
} from "../lib/portal/booking.ts";

const input = {
  ref: "ref-a",
  slot: 10000,
  end: 11800,
  calendarKey: "calendar-a",
  attempt: "attempt-a",
  name: "Test Caller",
  phone: "0000000",
};
const eventFor = (b) => ({
  id: b.ref,
  status: "confirmed",
  start: { dateTime: new Date(b.slot * 1000).toISOString() },
  end: { dateTime: new Date(b.end * 1000).toISOString() },
});
function fixture() {
  const rows = new Map(),
    events = new Map();
  let inserts = 0;
  const d = {
    lookup: async (ref) => rows.get(ref) ?? null,
    reserve: async (b) => {
      if (
        rows.has(b.ref) ||
        !isFree(
          b.slot,
          b.end,
          [...rows.values()].map((r) => ({ start: r.slot, end: r.end })),
        )
      )
        return false;
      rows.set(b.ref, { ...b, state: "checking" });
      return true;
    },
    free: async () => true,
    begin: async (b) => {
      const r = rows.get(b.ref);
      if (r?.state !== "checking" || r.attempt !== b.attempt)
        throw Error("conflict");
      r.state = "pending";
    },
    release: async (b) => {
      const r = rows.get(b.ref);
      if (r?.attempt !== b.attempt || r.state === "confirmed")
        throw Error("conflict");
      rows.delete(b.ref);
    },
    confirm: async (b) => {
      const r = rows.get(b.ref);
      if (r.attempt !== b.attempt || r.state === "checking")
        throw Error("conflict");
      r.state = "confirmed";
    },
    insert: async (b) => {
      inserts++;
      const event = eventFor(b);
      events.set(b.ref, event);
      return { kind: "created", event };
    },
    retrieve: async (ref) => events.get(ref) ?? null,
  };
  return { d, rows, events, inserts: () => inserts };
}
test("free/busy timeout releases the checking reservation and allows retry", async () => {
  const f = fixture();
  f.d.free = async () => {
    throw Error("timeout");
  };
  assert.equal((await bookAppointment(input, f.d)).status, "retry");
  assert.equal(f.rows.size, 0);
  assert.equal(f.inserts(), 0);
  f.d.free = async () => true;
  assert.equal((await bookAppointment(input, f.d)).confirmed, true);
});
test("busy calendar releases reservation without creating an event", async () => {
  const f = fixture();
  f.d.free = async () => false;
  assert.equal((await bookAppointment(input, f.d)).status, "unavailable");
  assert.equal(f.rows.size, 0);
  assert.equal(f.inserts(), 0);
});
test("definite Google rejection releases the pending reservation", async () => {
  const f = fixture();
  f.d.insert = async () => ({ kind: "rejected" });
  assert.equal((await bookAppointment(input, f.d)).status, "retry");
  assert.equal(f.rows.size, 0);
});
test("two overlapping confirmations produce exactly one event", async () => {
  const f = fixture();
  const other = {
    ...input,
    slot: 10900,
    end: 12700,
    ref: "ref-b",
    attempt: "attempt-b",
  };
  const results = await Promise.all([
    bookAppointment(input, f.d),
    bookAppointment(other, f.d),
  ]);
  assert.equal(results.filter((r) => r.confirmed).length, 1);
  assert.equal(f.inserts(), 1);
});
test("same call retry returns the original confirmation without a second write", async () => {
  const f = fixture();
  await bookAppointment(input, f.d);
  assert.deepEqual(await bookAppointment({ ...input, attempt: "retry" }, f.d), {
    confirmed: true,
    slot: input.slot,
  });
  assert.equal(
    (await bookAppointment({ ...input, slot: 20000, end: 21800 }, f.d)).status,
    "review",
  );
  assert.equal(f.inserts(), 1);
});
test("changed calendar or duration cannot reuse a previous confirmation", async () => {
  const f = fixture();
  assert.equal((await bookAppointment(input, f.d)).confirmed, true);
  for (const change of [{ end: input.slot + 3600 }, { calendarKey: "other" }]) {
    const result = await bookAppointment({ ...input, ...change }, f.d);
    assert.equal(result.status, "review");
  }
  assert.equal(f.inserts(), 1);
});
test("Google created the event but lost the response: read-back confirms the exact event", async () => {
  const f = fixture(),
    insert = f.d.insert;
  f.d.insert = async (b) => {
    await insert(b);
    throw Error("timeout");
  };
  assert.equal((await bookAppointment(input, f.d)).confirmed, true);
  assert.equal(f.rows.get(input.ref).state, "confirmed");
  assert.equal(f.inserts(), 1);
});
test("unknown Google result remains blocked and a later retry reconciles it", async () => {
  const f = fixture();
  f.d.insert = async () => {
    throw Error("timeout");
  };
  assert.equal((await bookAppointment(input, f.d)).status, "review");
  assert.equal(f.rows.get(input.ref).state, "pending");
  assert.equal(
    (await bookAppointment({ ...input, ref: "ref-b" }, f.d)).status,
    "unavailable",
  );
  f.events.set(input.ref, eventFor(input));
  assert.equal(
    (await bookAppointment({ ...input, attempt: "retry" }, f.d)).confirmed,
    true,
  );
});
test("wrong calendar, cancelled event or wrong appointment time cannot confirm", async () => {
  const f = fixture();
  f.d.insert = async () => ({ kind: "unknown" });
  await bookAppointment(input, f.d);
  f.events.set(input.ref, { ...eventFor(input), status: "cancelled" });
  assert.equal((await bookAppointment(input, f.d)).status, "review");
  f.events.set(input.ref, eventFor({ ...input, end: input.end + 1800 }));
  assert.equal((await bookAppointment(input, f.d)).status, "review");
  f.events.set(input.ref, eventFor(input));
  assert.equal(
    (await bookAppointment({ ...input, calendarKey: "other" }, f.d)).status,
    "review",
  );
});
test("local confirmation failure after event creation can be reconciled", async () => {
  const f = fixture(),
    confirm = f.d.confirm;
  f.d.confirm = async () => {
    throw Error("database timeout");
  };
  assert.equal((await bookAppointment(input, f.d)).status, "review");
  f.d.confirm = confirm;
  assert.equal((await bookAppointment(input, f.d)).confirmed, true);
  assert.equal(f.inserts(), 1);
});
test("expired or failed pre-write transition never creates an event", async () => {
  const f = fixture();
  f.d.begin = async () => {
    throw Error("expired");
  };
  assert.equal((await bookAppointment(input, f.d)).status, "retry");
  assert.equal(f.inserts(), 0);
  assert.equal(f.rows.size, 0);
});
test("availability respects adjacent appointments and rejects partial overlaps", () => {
  assert.equal(isFree(10, 20, [{ start: 20, end: 30 }]), true);
  assert.equal(isFree(10, 20, [{ start: 0, end: 10 }]), true);
  assert.equal(isFree(10, 20, [{ start: 19, end: 30 }]), false);
  assert.equal(matchesEvent({ ...input, state: "pending" }, null), false);
});

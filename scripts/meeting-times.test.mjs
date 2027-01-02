// Run with: node --test scripts/meeting-times.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { daytimeSlots, isTimeZone, openSlots, slotLabel } from "../lib/meeting-times.ts";

const at = (iso) => Date.parse(iso) / 1000;
// Saturday 2 January 2027, noon in Pakistan. And July, when clocks have moved.
const seasons = { January: at("2027-01-02T07:00:00Z"), July: at("2027-07-03T07:00:00Z") };
const hourIn = (zone, slot) =>
  Number(new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", hourCycle: "h23" }).format(slot * 1000));

for (const [season, now] of Object.entries(seasons)) {
  test(`${season}: the team is never asked to take a call at night`, () => {
    const slots = openSlots(now);
    assert.ok(slots.length > 100);
    for (const slot of slots) {
      const hour = hourIn("Asia/Karachi", slot);
      assert.ok((hour >= 7 && hour < 10) || (hour >= 18 && hour < 22), `${hour}:00 in Pakistan`);
      const day = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Karachi", weekday: "short" }).format(slot * 1000);
      assert.ok(!["Sat", "Sun"].includes(day));
    }
  });

  for (const zone of ["Pacific/Auckland", "Australia/Sydney", "Europe/London", "America/New_York", "America/Los_Angeles"]) {
    test(`${season}: a visitor in ${zone} sees working-day times only`, () => {
      const slots = daytimeSlots(openSlots(now), zone);
      assert.ok(slots.length >= 20, `${slots.length} slots`);
      for (const slot of slots) {
        const hour = hourIn(zone, slot);
        assert.ok(hour >= 8 && hour < 18, `${hour}:00`);
      }
    });
  }
}

test("nobody can book with less than 12 hours' notice or past three weeks", () => {
  const now = seasons.January;
  const slots = openSlots(now);
  assert.ok(slots[0] >= now + 12 * 3600);
  assert.ok(slots.at(-1) < now + 21 * 86400);
});

test("a visitor with no daytime match still sees times", () => {
  const night = [at("2027-01-05T14:00:00Z")];
  assert.deepEqual(daytimeSlots(night, "Pacific/Auckland"), night);
});

test("the booking email shows the customer's time first, then ours", () => {
  const label = slotLabel(at("2027-01-05T02:00:00Z"), "Pacific/Auckland");
  assert.match(label, /^Tuesday,? 5 January 2027 at 3:00\s?pm \(Auckland time\), which is Tuesday 7:00\s?am in Pakistan$/i);
});

test("an older page that sends no time zone gets Pakistan time", () => {
  assert.match(slotLabel(at("2027-01-05T02:00:00Z")), /7:00\s?am \(Pakistan time\)$/i);
});

test("time zones from the browser are checked", () => {
  assert.ok(isTimeZone("Pacific/Auckland"));
  assert.ok(!isTimeZone("Nowhere/<script>"));
});

// Run with: node --test scripts/login-limit.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MAX_TRIES,
  WINDOW_MS,
  clearTries,
  takeTry,
  visitorKey,
} from "../lib/admin/login-limit.ts";

const key = (headers) => visitorKey(new Headers(headers));

test("tries stop at the limit and start again after the wait", () => {
  const start = 1_000_000;
  for (let i = 0; i < MAX_TRIES; i++) assert.equal(takeTry("a", start), 0);
  assert.equal(takeTry("a", start), WINDOW_MS / 1000);
  assert.equal(takeTry("a", start + WINDOW_MS - 1), 1);
  assert.equal(takeTry("a", start + WINDOW_MS), 0);
});

test("trying again while blocked doesn't extend the wait", () => {
  const start = 5_000_000;
  for (let i = 0; i < MAX_TRIES; i++) takeTry("b", start);
  for (let i = 0; i < 100; i++) takeTry("b", start + 60_000);
  assert.equal(takeTry("b", start + WINDOW_MS), 0);
});

test("one visitor's tries don't block another, and success clears them", () => {
  const start = 9_000_000;
  for (let i = 0; i <= MAX_TRIES; i++) takeTry("c", start);
  assert.equal(takeTry("d", start), 0);
  clearTries("c");
  assert.equal(takeTry("c", start), 0);
});

test("visitors are told apart by the address Vercel sets", () => {
  assert.equal(key({ "x-vercel-forwarded-for": "203.0.113.7" }), "203.0.113.7");
  assert.equal(key({ "x-real-ip": "203.0.113.8" }), "203.0.113.8");
  // A header the visitor can send is ignored.
  assert.equal(key({ "x-forwarded-for": "198.51.100.1" }), "local");
  assert.equal(key({}), "local");
});

test("one IPv6 network counts as one visitor", () => {
  const first = key({ "x-real-ip": "2001:db8:1:2:aaaa:bbbb:cccc:dddd" });
  assert.equal(first, "2001:db8:1:2");
  assert.equal(key({ "x-real-ip": "2001:0DB8:0001:0002::1" }), first);
  assert.notEqual(key({ "x-real-ip": "2001:db8:1:3::1" }), first);
  assert.equal(key({ "x-real-ip": "2001:db8::1" }), "2001:db8:0:0");
  assert.equal(key({ "x-real-ip": "::1" }), "0:0:0:0");
  assert.equal(key({ "x-real-ip": "::ffff:203.0.113.7" }), "::ffff:203.0.113.7");
});

// Run with: node --test scripts/sara-voice.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { pickVoice } from "../lib/sara-voice.ts";

const voice = (name, lang = "en-US") => ({ name, lang });
const david = voice("Microsoft David - English (United States)");
const mark = voice("Microsoft Mark - English (United States)");
const zira = voice("Microsoft Zira - English (United States)");

test("Sara gets the female voice on Windows, where a male voice is first", () => {
  assert.equal(pickVoice([david, mark, zira], "female"), zira);
  assert.equal(pickVoice([david, mark, zira], "female", "en-AU"), zira);
});

test("a female voice wins over a male voice with the right accent", () => {
  const james = voice("Microsoft James - English (Australia)", "en-AU");
  const catherine = voice("Microsoft Catherine - English (Australia)", "en-AU");
  assert.equal(pickVoice([james, zira], "female", "en-AU"), zira);
  assert.equal(pickVoice([zira, james, catherine], "female", "en-AU"), catherine);
});

test("'Female' in a name is not read as 'male'", () => {
  const woman = voice("Google UK English Female", "en-GB");
  const man = voice("Google UK English Male", "en-GB");
  assert.equal(pickVoice([man, woman], "female", "en-GB"), woman);
  assert.equal(pickVoice([woman, man], "male", "en-GB"), man);
});

test("Apple voices are recognised", () => {
  const list = [voice("Daniel", "en-GB"), voice("Karen", "en-AU"), voice("Samantha")];
  assert.equal(pickVoice(list, "female", "en-AU").name, "Karen");
  assert.equal(pickVoice(list, "female").name, "Samantha");
});

test("a voice with no known name is used when there is nothing better", () => {
  const android = voice("English Australia", "en_AU");
  assert.equal(pickVoice([david, android], "female", "en-AU"), android);
});

test("a known male voice never speaks as Sara", () => {
  assert.equal(pickVoice([david, mark], "female"), null);
  assert.equal(pickVoice([], "female"), null);
  assert.equal(pickVoice([voice("Hortense", "fr-FR")], "female"), null);
});

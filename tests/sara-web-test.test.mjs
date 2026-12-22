import assert from "node:assert/strict";
import test from "node:test";
import { webTestRequest, TEST_DURATION_MS } from "../lib/portal/web-test.ts";

test("web call is scoped to the synced agent and leaves live tools disabled", () => {
  const request = webTestRequest("agent-test", "llm-test", 4, {
    agent: "Sara",
    business: "Example Clinic",
    greeting: "Welcome",
    voice: "voice-test",
    speed: 1.1,
  });
  assert.equal(request.agent_id, "agent-test");
  assert.deepEqual(request.agent_override.agent.response_engine, {
    type: "retell-llm",
    llm_id: "llm-test",
    version: 4,
  });
  assert.equal(request.agent_override.agent.voice_id, "voice-test");
  assert.equal(request.agent_override.agent.voice_speed, 1.1);
  assert.equal(request.agent_override.agent.max_call_duration_ms, 120000);
  assert.equal(TEST_DURATION_MS, 120000);
  assert.equal(
    request.agent_override.agent.data_storage_setting,
    "basic_attributes_only",
  );
  assert.equal(request.agent_override.agent.post_session_tools, null);
  assert.deepEqual(request.agent_override.agent.webhook_events, []);
  assert.deepEqual(
    request.agent_override.retell_llm.general_tools.map((t) => t.name),
    ["end_call"],
  );
  assert.match(request.agent_override.retell_llm.begin_message, /No bookings/);
  assert.equal("phone_number" in request, false);
  assert.equal("api_key" in request, false);
});

test("optional LLM version is omitted if provider did not report one", () => {
  const request = webTestRequest("agent", "llm", undefined, {
    agent: "Sara",
    business: "Example",
    greeting: "",
    voice: "voice",
    speed: 1,
  });
  assert.deepEqual(request.agent_override.agent.response_engine, {
    type: "retell-llm",
    llm_id: "llm",
  });
});

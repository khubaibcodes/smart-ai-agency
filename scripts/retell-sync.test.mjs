import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { z } from "zod";

function load(name, modules) {
  const source = readFileSync(
    new URL("../lib/portal/" + name + ".ts", import.meta.url),
    "utf8",
  );
  const js = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;
  const exports = {};
  vm.runInNewContext(js, {
    exports,
    require(id) {
      if (!Object.hasOwn(modules, id)) throw Error("Unexpected import: " + id);
      return modules[id];
    },
  });
  return exports;
}
function setup() {
  const profile = load("profile", { zod: { z } });
  const state = {
    profile: { ...profile.empty, voice: "demo", gender: "female", booking: false },
    retell: "mock", voices: [{ id: "demo", gender: "female" }],
  };
  const requests = [];
  const api = {
    llm: {
      create: async (body) => {
        requests.push("model");
        if (body.start_speaker !== "agent") throw { status: 400 };
        return { llm_id: "model-a" };
      },
      update: async (id, body) => {
        requests.push("update");
        assert.equal(id, "model-a");
        assert.equal(body.start_speaker, "agent");
        return { llm_id: id };
      },
    },
    agent: {
      create: async (body) => {
        requests.push("agent");
        assert.equal(body.response_engine.llm_id, "model-a");
        return { agent_id: "agent-a" };
      },
    },
  };
  const { sync } = load("providers", {
    "retell-sdk": class { constructor() { return api; } },
    "./profile": profile, "./server": { Problem: Error }, zod: { z },
  });
  let stored = state;
  const run = async (failAt = 0) => {
    const account = { c: structuredClone(stored) };
    let saves = 0;
    await sync(account, async () => {
      if (++saves === failAt) throw "private storage detail";
      stored = structuredClone(account.c);
    });
  };
  return { api, run, requests, read: () => stored };
}

test("cascading model excludes live-only voices and blocks cached Quartz before writes", async () => {
  const profile = load("profile", { zod: { z } });
  const rows = [
    { voice_id: "openai-Quartz", provider: "openai", gender: "female" },
    { voice_id: "demo-compatible", provider: "elevenlabs", gender: "female" },
  ];
  class Mock {
    voice = { list: async () => rows };
  }
  const { voices, sync } = load("providers", {
    "retell-sdk": Mock, "./profile": profile, "./server": { Problem: Error }, zod: { z },
  });
  const choices = await voices("mock");
  assert.equal(choices.length, 1);
  assert.equal(choices[0].id, "demo-compatible");
  const c = { retell: "mock", profile: { voice: "openai-Quartz", gender: "female" },
    voices: [{ id: "openai-Quartz", gender: "female" }] };
  await assert.rejects(sync({ c }, assert.fail), /Reload voices/);
  assert.equal(c.pendingCreation, undefined);
});

test("definite rejection preserves the model for a manual retry and hides provider details", async () => {
  const { api, run, requests, read } = setup();
  const create = api.agent.create;
  api.agent.create = async () => { throw { status: 403, message: "private" }; };
  await assert.rejects(run(), (e) => /agent creation.*403/.test(e.message) && !e.message.includes("private"));
  assert.equal(read().llm, "model-a");
  assert.equal(read().synced, undefined);
  api.agent.create = create;
  await run();
  assert.deepEqual(requests, ["model", "update", "agent"]);
  assert.equal(read().agent, "agent-a");
});

test("model validation failure stops before agent creation", async () => {
  const { api, run, requests, read } = setup();
  api.llm.create = async () => { throw { status: 422 }; };
  await assert.rejects(run(), /model creation.*422/);
  assert.deepEqual(requests, []);
  assert.equal(read().pendingCreation, undefined);
});

test("missing ID and uncertain agent outcome block repeat creates", async () => {
  for (const stage of ["model", "agent"]) {
    const { api, run, read } = setup();
    if (stage === "model") api.llm.create = async () => ({});
    else api.agent.create = async () => { throw { status: 503 }; };
    await assert.rejects(run(), /could not be confirmed/);
    assert.equal(read().pendingCreation, stage);
    await assert.rejects(run(), /unresolved/);
  }
});

test("storage failure stops at each checkpoint without replaying a create", async () => {
  for (const step of [1, 2, 3]) {
    const { run, requests } = setup();
    await assert.rejects(run(step), /Could not save/);
    if (step > 1) await assert.rejects(run(), /unresolved/);
    assert.deepEqual(requests, ["model", "agent"].slice(0, step - 1));
  }
});

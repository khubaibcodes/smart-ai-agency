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
test("Harbour Tap uses a fresh agent and model without bookings, messages or calls", async () => {
  const profile = load("profile", { zod: { z } });
  const demo = profile.profileSchema.parse(
    JSON.parse(
      readFileSync(
        new URL("../demos/harbour-tap.json", import.meta.url),
        "utf8",
      ),
    ),
  );
  const created = [];
  class FakeRetell {
    llm = {
      create: async (body) => {
        created.push(body);
        return { llm_id: "demo-model" };
      },
    };
    agent = {
      create: async (body) => {
        created.push(body);
        return { agent_id: "demo-agent" };
      },
    };
  }
  const { sync } = load("providers", {
    "retell-sdk": FakeRetell,
    "./profile": profile,
    "./server": { Problem: Error },
    zod: { z },
  });
  const account = {
    c: {
      profile: demo,
      retell: "mock",
      voices: [{ id: "demo-voice", gender: "female" }],
    },
  };
  await assert.rejects(sync(account), /Select a Retell voice/);
  assert.equal(created.length, 0);
  demo.voice = "demo-voice";
  const checkpoints = [];
  await sync(account, async () => checkpoints.push(structuredClone(account.c)));
  assert.equal(checkpoints[0].pendingCreation, "model");
  assert.equal(checkpoints[1].llm, "demo-model");
  assert.equal(checkpoints[1].pendingCreation, "agent");
  assert.equal(checkpoints[2].pendingCreation, undefined);
  assert.equal(created.length, 2);
  const [model, agent] = created;
  assert.equal(model.start_speaker, "agent");
  assert.match(model.begin_message, /Sara.*Harbour Tap Plumbing.*demo/);
  assert.match(model.general_prompt, /Do not offer appointments/);
  assert.match(model.general_prompt, /Pacific\/Auckland/);
  assert.equal(model.general_tools.length, 1);
  assert.equal(model.general_tools[0].type, "end_call");
  assert.equal(agent.response_engine.llm_id, "demo-model");
  assert.equal(account.c.agent, "demo-agent");
  assert.equal(account.c.synced, profile.agentSnapshot(demo));
});

import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import ts from "typescript";
import * as crypto from "node:crypto";
import { z } from "zod";

function fixture(settings) {
  const env = {
    SARA_WORKER_URL: "https://fixture.example.workers.dev",
    SARA_WORKER_KEY: "example",
    BLOB_READ_WRITE_TOKEN: "local-placeholder",
    ...settings,
  };
  let attempts = 0;
  function forbidden() {
    attempts++;
    throw Error("Unexpected effect in offline preview");
  }
  const modules = {
    "node:crypto": crypto, "server-only": {}, zod: { z },
    "next/server": { NextResponse: Response, after: forbidden },
    "@vercel/blob": { get: forbidden, put: forbidden, del: forbidden },
    "@supabase/supabase-js": { createClient: forbidden },
    "@/lib/sara-delivery": { enqueue: forbidden },
    "@/lib/validation/contact": { validateContactPayload: forbidden },
    "@/lib/traffic-channels.json": [], "@/lib/industries.json": [],
    "@/lib/sara-demo": { scenes: { Plumbing: {} } },
  };
  function load(file) {
    const source = readFileSync(new URL("../" + file + ".ts", import.meta.url), "utf8");
    const exports = {};
    const js = ts.transpileModule(source, { compilerOptions: {
      target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS,
    }}).outputText;
    vm.runInNewContext(js, {
      exports, process: { env }, Response, URL, AbortSignal, fetch: forbidden,
      require: name => {
        assert.ok(Object.hasOwn(modules, name), name);
        return modules[name];
      },
    });
    return exports;
  }
  const worker = modules["@/lib/sara-worker"] = load("lib/sara-worker");
  return { worker, load, attempts: () => attempts };
}

for (const settings of [
  { VERCEL_ENV: "preview" },
  { VERCEL_ENV: "production", SARA_DEPLOYMENT_MODE: "staging" },
]) {
  test("inherited production configuration stays dormant in " + JSON.stringify(settings), async () => {
    const { worker, load, attempts } = fixture(settings);
    assert.equal(worker.worker, "");
    assert.equal(worker.bridgeKey(), "");
    assert.equal(await worker.callWorker({ action: "portal" }), 503);
    const request = new Proxy({}, { get: () => assert.fail("request read before preview guard") });
    for (const path of ["app/api/contact/route", "app/api/sara/route"]) {
      assert.equal((await load(path).POST(request)).status, 503);
    }
    assert.equal(attempts(), 0);
  });
}

test("production bridge selection still accepts the configured target without a request", () => {
  const { worker, attempts } = fixture({ VERCEL_ENV: "production" });
  assert.equal(worker.worker, "https://fixture.example.workers.dev");
  assert.equal(worker.bridgeKey(), "example");
  assert.equal(attempts(), 0);
});

import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  allowedRetellKey, allowedStagingValue, allowProvider, bridgeConfig,
  googleConfig, productionWorker, stagingOrigin,
} from "../lib/sara-deployment.ts";

const key = "a".repeat(64), stage = "b".repeat(32);
const preview = {
  VERCEL_ENV: "preview",
  SARA_WORKER_URL: productionWorker,
  SARA_WORKER_KEY: "inherited-production-key",
  BLOB_READ_WRITE_TOKEN: "inherited-production-blob",
  SARA_ALLOW_PHONE: "yes",
  SARA_ALLOW_WEB_TEST: "yes",
  SARA_ALLOW_NOTIFICATIONS: "yes",
  SARA_GOOGLE_ID: "production-id",
};
const configured = {
  ...preview,
  SARA_STAGING_ORIGIN: "https://sara-test.example.invalid",
  SARA_STAGING_WORKER_URL: "https://sara-staging-test.example.workers.dev",
  SARA_STAGING_WORKER_KEY: key,
  SARA_STAGING_ID: stage,
};
const empty = { url: "", key: "", stage: "" };
test("preview never inherits production worker, secret, Google client or live flags", () => {
  assert.deepEqual(bridgeConfig(preview), empty);
  assert.equal(googleConfig(preview).id, undefined);
  for (const flag of ["PHONE","WEB_TEST","NOTIFICATIONS"]) assert.equal(allowProvider(flag, preview),false);
});
test("stage must use distinct HTTPS origin, worker and key", () => {
  assert.deepEqual(bridgeConfig(configured), {url:configured.SARA_STAGING_WORKER_URL,key,stage});
  for (const patch of [
    { SARA_STAGING_WORKER_URL:productionWorker },
    { SARA_STAGING_WORKER_URL:"https://evil.example" },
    { SARA_STAGING_WORKER_URL:"https://user:pass@sara-staging-test.example.workers.dev" },
    { SARA_STAGING_WORKER_URL:configured.SARA_STAGING_WORKER_URL+"/path" },
    { SARA_STAGING_WORKER_KEY:"short" },
    { SARA_STAGING_ID:"not-an-id" },
    { SARA_STAGING_ORIGIN:"https://www.smartaiaoltions.com" },
    { SARA_STAGING_ORIGIN:"https://www.smartaisolutions.com" },
    { SARA_STAGING_ORIGIN:"http://localhost:3000" },
    { SARA_STAGING_ORIGIN:"https://sara-test.example.invalid/path" },
    { SARA_WORKER_KEY:key },
    { NEXT_PUBLIC_SITE_URL:configured.SARA_STAGING_ORIGIN+"/" },
    { SARA_WORKER_URL:configured.SARA_STAGING_WORKER_URL },
  ]) assert.deepEqual(bridgeConfig({...configured,...patch}),empty,JSON.stringify(patch));
  assert.equal(stagingOrigin(configured),configured.SARA_STAGING_ORIGIN);
});
test("each billable operation requires separate explicit staging consent", () => {
  for (const flag of ["PHONE","WEB_TEST","NOTIFICATIONS"]) {
    assert.equal(allowProvider(flag, configured),false);
    assert.equal(allowProvider(flag,{...configured,SARA_STAGING_LIVE_TESTS:"yes"}),false);
    assert.equal(allowProvider(flag,{...configured,["SARA_STAGING_ALLOW_"+flag]:"yes"}),false);
    assert.equal(allowProvider(flag,{...configured,SARA_STAGING_LIVE_TESTS:"yes",["SARA_STAGING_ALLOW_"+flag]:"yes"}),true);
  }
});
test("Retell key, Twilio test line, caller and recipient are allowlisted", () => {
  const env={...configured,SARA_STAGING_RETELL_KEY_SHA256:createHash("sha256").update("test-key").digest("hex"),
    SARA_STAGING_TEST_PHONE:"+15550100001",SARA_STAGING_TEST_CALLER:"+15550100002",SARA_STAGING_TEST_EMAIL:"test@example.invalid"};
  assert.equal(allowedRetellKey("test-key",env),true);
  assert.equal(allowedRetellKey("production-key",env),false);
  assert.equal(allowedRetellKey("test-key",preview),false);
  assert.equal(allowedStagingValue("+15550100001","PHONE",env),true);
  assert.equal(allowedStagingValue("+15550100002","PHONE",env),false);
  assert.equal(allowedStagingValue("+15550100002","CALLER",env),true);
  assert.equal(allowedStagingValue("TEST@example.invalid","EMAIL",env),true);
  assert.equal(allowedStagingValue("customer@example.invalid","EMAIL",env),false);
  assert.equal(allowedStagingValue("","PHONE",configured),false);
});
test("staging OAuth settings never use generic Google settings", () => {
  const env={...configured,SARA_STAGING_GOOGLE_ID:"staging-client",SARA_STAGING_GOOGLE_SECRET:"test-secret",
    SARA_STAGING_GOOGLE_EMAIL:"calendar@example.invalid"};
  assert.deepEqual(googleConfig(env),{id:"staging-client",secret:"test-secret",email:"calendar@example.invalid"});
});
test("production bridge fallback and live flag behavior remain unchanged", () => {
  const env={VERCEL_ENV:"production",BLOB_READ_WRITE_TOKEN:"test-only",SARA_GOOGLE_ID:"google",SARA_ALLOW_PHONE:"yes"};
  const cfg=bridgeConfig(env);
  assert.equal(cfg.url,productionWorker);
  assert.match(cfg.key,/^[a-f0-9]{64}$/);
  assert.equal(cfg.stage,"");
  assert.equal(allowProvider("PHONE",env),true);
  assert.equal(googleConfig(env).id,"google");
  assert.equal(allowedRetellKey("existing",env),true);
});

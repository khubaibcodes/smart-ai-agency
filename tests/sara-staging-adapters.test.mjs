/** Exercise real stage-aware adapters without any external traffic. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { registerHooks } from "node:module";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = new URL("../", import.meta.url);
const hook = registerHooks({ resolve(specifier, context, next) {
  if (specifier === "server-only") return {url:"data:text/javascript,export{}",shortCircuit:true};
  if (specifier === "next/server") return next("next/server.js",context);
  if (context.parentURL?.startsWith(root.href) && !context.parentURL.includes("/node_modules/")) {
    const path = specifier.startsWith("@/") ? new URL(specifier.slice(2),root) :
      specifier.startsWith(".") ? new URL(specifier,context.parentURL) : null;
    if (path && existsSync(fileURLToPath(path)+".ts")) return next(path.href+".ts",context);
  }
  return next(specifier,context);
}});
Object.assign(process.env,{
  VERCEL_ENV:"preview", SARA_STAGING_ORIGIN:"https://stage.example.invalid",
  SARA_STAGING_WORKER_URL:"https://sara-staging-test.example.workers.dev",
  SARA_STAGING_WORKER_KEY:"a".repeat(64), SARA_STAGING_ID:"b".repeat(32),
  SARA_STAGING_RETELL_KEY_SHA256:createHash("sha256").update("test-only-retell").digest("hex"),
  SARA_STAGING_GOOGLE_ID:"test-google-id",SARA_STAGING_GOOGLE_SECRET:"test-google-secret",
  SARA_STAGING_GOOGLE_EMAIL:"calendar@example.invalid",
  SARA_STAGING_TEST_PHONE:"+15550100001",SARA_STAGING_TEST_CALLER:"+15550100002",
});
const { workerResponse }=await import("../lib/sara-worker.ts");
const { tokens, scope }=await import("../lib/portal/calendar.ts");
const { client, verifiedInboundCall }=await import("../lib/portal/providers.ts");
hook.deregister();
test("staging bridge cannot fall back or dispatch public marketing actions", async t=>{
  let calls=0;
  t.mock.method(globalThis,"fetch",async(input,init)=>{
    calls++;
    assert.equal(input,process.env.SARA_STAGING_WORKER_URL);
    assert.equal(init.headers["X-Sara-Staging-ID"],process.env.SARA_STAGING_ID);
    assert.equal(init.headers.Authorization,"Bearer "+process.env.SARA_STAGING_WORKER_KEY);
    return Response.json({ready:true});
  });
  assert.equal((await workerResponse({action:"inquiry"})).status,403);
  assert.equal(calls,0);
  assert.equal((await workerResponse({action:"stage_check"})).status,200);
  assert.equal(calls,1);
  const saved=process.env.SARA_STAGING_WORKER_URL;
  process.env.SARA_STAGING_WORKER_URL="https://sara-sellbird.smart-ai-sara-mail.workers.dev";
  try { assert.equal((await workerResponse({action:"portal"})).status,503); }
  finally { process.env.SARA_STAGING_WORKER_URL=saved; }
  assert.equal(calls,1);
});
test("staging Google refresh uses only approved OAuth client and verified owner", async t=>{
  assert.match(scope,/openid email/);
  let verified=true, email="calendar@example.invalid", calls=0;
  t.mock.method(globalThis,"fetch",async(input,init)=>{
    calls++;
    if (input==="https://oauth2.googleapis.com/token") {
      assert.equal(init.body.get("client_id"),"test-google-id");
      assert.equal(init.body.get("client_secret"),"test-google-secret");
      return Response.json({access_token:"test-access"});
    }
    assert.equal(input,"https://openidconnect.googleapis.com/v1/userinfo");
    assert.equal(init.headers.Authorization,"Bearer test-access");
    return Response.json({email,email_verified:verified});
  });
  assert.equal((await tokens({refresh_token:"fixture",grant_type:"refresh_token"})).access_token,"test-access");
  email="production@example.invalid";
  await assert.rejects(tokens({refresh_token:"fixture",grant_type:"refresh_token"}),/approved test Google account/);
  email="calendar@example.invalid"; verified=false;
  await assert.rejects(tokens({refresh_token:"fixture",grant_type:"refresh_token"}),/approved test Google account/);
  assert.equal(calls,6);
});
test("staging Retell rejects the wrong key and non-test inbound callers", async t=>{
  assert.throws(()=>client("production-key"),/approved staging Retell credential/);
  const account={c:{retell:"test-only-retell",agent:"agent-test",phone:"+15550100001"}};
  let calls=0, from="+15550100002";
  t.mock.method(globalThis,"fetch",async(input,init)=>{
    calls++;
    const r=new Request(input,init);
    assert.equal(new URL(r.url).hostname,"api.retellai.com");
    assert.equal(r.headers.get("authorization"),"Bearer test-only-retell");
    return Response.json({call_id:"call-test",call_type:"phone_call",call_status:"ongoing",
      agent_id:"agent-test",direction:"inbound",to_number:account.c.phone,from_number:from});
  });
  assert.equal(await verifiedInboundCall(account,"call-test"),false);
  assert.equal(calls,0);
  Object.assign(process.env,{SARA_STAGING_LIVE_TESTS:"yes",SARA_STAGING_ALLOW_PHONE:"yes"});
  try {
    assert.equal(await verifiedInboundCall(account,"call-test"),true);
    from="+15550100003";
    assert.equal(await verifiedInboundCall(account,"call-test"),false);
    assert.equal(calls,2);
  } finally {
    delete process.env.SARA_STAGING_LIVE_TESTS;
    delete process.env.SARA_STAGING_ALLOW_PHONE;
  }
});

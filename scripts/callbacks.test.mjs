import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { z } from "zod";

function load(file, modules, env = {}) {
  const source = readFileSync(new URL("../"+file, import.meta.url), "utf8");
  const js = ts.transpileModule(source, {compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
  }}).outputText;
  const exports = {};
  vm.runInNewContext(js, {exports, Buffer, process:{env}, require(id) {
    if (!Object.hasOwn(modules,id)) throw Error("Unexpected import");
    return modules[id];
  }});
  return exports;
}

const viewer = "staff@example.invalid";
const origin = "https://example.invalid";
const note = {name:"Alex", phone:"+61 491 570 006", issue:"Tap leak", area:"Richmond",window:"Monday AM Melbourne"};
const add = {op:"add", viewer, note, requestId:"11111111-1111-4111-8111-111111111111"};

function setup(enabled=true) {
  const calls = [];
  const box = new Map();
  const server = {
    origin,
    session: () => "local-test",
    account: async () => ({id:"a",email:viewer}),
    json:(body,status=200)=>({status,body}),
    failure:()=>({status:503,body:{}}),
    seal:(scope,data)=>{box.set(scope,data);return "opaque"},
    open:(scope)=>box.get(scope),
    db:async (op,data)=>{
      calls.push({op,data});
      return {items:[{...data, created:100,done:null}]};
    },
  };
  const profile = load("lib/portal/profile.ts",{zod:{z}});
  const {POST} = load("app/api/portal/callbacks/route.ts", {
    zod:{z}, "@/lib/portal/server":server,
    "@/lib/portal/callback":load("lib/portal/callback.ts", {zod:{z},"./profile":profile}),
  }, enabled ? {NEXT_PUBLIC_SARA_CALLBACKS:"yes"} : {});
  const post=(data,from=origin)=>POST({
    headers:new Headers({origin:from,"content-type":"application/json"}),
    text:async()=>JSON.stringify(data),
  });
  return {calls,post,server};
}

test("disabled by default, requires origin, session and matching workspace",async()=>{
  assert.equal((await setup(false).post(add)).status,404);
  const {post,calls,server}=setup();
  assert.equal((await post(add,"https://other.invalid")).status,403);
  assert.equal((await post({...add,viewer:"other@example.invalid"})).status,403);
  assert.equal((await post({...add,tenant:"b"})).status,400);
  server.session=()=>{throw Error()};
  assert.equal((await post(add)).status,503);
  assert.equal(calls.length,0);
});
test("dashboard receives delivery status without exposing private mail fields",async()=>{
  const {post,server}=setup();
  const {db}=server;
  server.db=async (...args)=>{
    const result=await db(...args);
    Object.assign(result.items[0],{overdue:true,mail:{new:"review",reminder:"retry",email:viewer}});
    return result;
  };
  const item=(await post(add)).body.items[0];
  assert.equal(item.overdue,true);
  assert.equal(item.mail.new,"review");
  assert.equal(item.mail.reminder,"retry");
  assert.ok(!("email" in item.mail));
});

test("only valid job outcomes and integer minor units reach the selected workspace",async()=>{
  const {post,calls,server}=setup();
  const job={version:0,outcome:"won",cents:1050,currency:"NZD"};
  const action={op:"job",job,viewer,requestId:add.requestId};
  for(const fields of [{cents:null},{currency:null},{currency:"BTC"},{cents:1.3},{cents:-1},
    {version:-1},{tenant:"other"},{outcome:"lost"},{outcome:"unknown"}])
    assert.equal((await post({...action,job:{...job,...fields}})).status,400);
  assert.equal((await post({...action,tenant:"other"})).status,400);
  assert.equal((await post({...action,viewer:"wrong@example.invalid"})).status,403);
  assert.equal((await post({op:"list",viewer,page:-1})).status,400);
  assert.equal(calls.length,0);
  const {db}=server;
  server.db=async(op,data)=>{
    await db(op,data);
    return {items:[],report:[{age:0,total:1,completed:1,won:1,lost:0,elapsed:120,
      currency:"NZD",cents:1050,private:"filtered"}]};
  };
  const result=await post(action);
  assert.equal(result.body.report[0].cents,1050);
  assert.equal(result.body.report[0].private,undefined);
  assert.equal(calls[0].op,"callback_job");
  assert.equal(calls[0].data.tenant,"a");
  assert.equal(calls[0].data.cents,1050);
});

test("reject invalid requests before storage",async()=>{
  const {post,calls}=setup();
  for(const fields of [{name:" "},{issue:"<script>"},{phone:""},{phone:"123"},{area:"a\nb"},{window:"x".repeat(101)}])
    assert.equal((await post({...add,note:{...note,...fields}})).status,400);
  assert.equal((await post({...add,requestId:"fake"})).status,400);
  assert.equal((await post({...add,notes:"x".repeat(4097)})).status,413);
  assert.equal(calls.length,0);
});
test("only sealed content crosses the bridge and returned notes are scoped",async()=>{
  const {post,calls,server}=setup();
  const res=await post(add);
  assert.equal(res.body.items[0].note.phone,"+61491570006");
  assert.equal(JSON.stringify(calls).includes("Richmond"),false);
  assert.equal(calls[0].data.payload,"opaque");
  assert.equal(calls[0].data.tenant,"a");
  assert.equal(calls[0].op,"callback_add");
  server.db=async()=>({items:[{requestId:"22222222-2222-4222-8222-222222222222",payload:"opaque",created:0,done:null}]});
  assert.equal((await post({op:"list",viewer})).status,503);
  server.db=async()=>{throw Error("storage unavailable")};
  assert.equal((await post({op:"done",viewer,requestId:add.requestId})).status,503);
});

import { createHash, timingSafeEqual } from "node:crypto";

async function inboundFixture() {
  const id="a".repeat(32);
  const call={call_id:"call_fixture",agent_id:"pilot",call_type:"phone_call",direction:"inbound",to_number:"+61491570001"};
  const env={NEXT_PUBLIC_SARA_CALLBACKS:"yes",SARA_INBOUND_CALLBACK_TENANT:id,SARA_INBOUND_CALLBACK_AGENT:"pilot"};
  const profile=load("lib/portal/profile.ts",{zod:{z}});
  const f={writes:[],reads:0,env,call,live:{...call,call_status:"ongoing"}};
  const a={id,revision:7,c:{phone:call.to_number,agent:"pilot",llm:"model",retell:"mock",
    profile:{...profile.empty,business:"Fixture",booking:false,gender:"female",voice:"mock"},
    voices:[{id:"mock",gender:"female"}]}};
  const box=new Map();
  class Fake {
    llm={update:async(id,model)=>{f.model=model;return {llm_id:id}}};
    agent={update:async id=>({agent_id:id})};
    call={retrieve:async id=>{f.reads++;assert.equal(id,call.call_id);if(f.offline)throw Error();return f.live}};
  }
  const server={
    origin,mac:v=>createHash("sha256").update(v).digest("hex"),
    account:async()=>a,json:(body,status=200)=>({status,body}),
    seal:(scope,data)=>{const ref="opaque"+box.size;box.set(ref,{scope,data});return ref},
    open:(scope,ref)=>{const item=box.get(ref);assert.equal(scope,item.scope);return item.data},
    db:async(op,row)=>{
      assert.equal(op,"callback_inbound");
      f.writes.push(row);
      if(f.fail)throw Error("private storage error");
      if(f.empty)return {};
      return f.writes[0];
    },
  };
  const providers=load("lib/portal/providers.ts",{
    "./server":server,"./profile":profile,"retell-sdk":{default:Fake},zod:{z},
  },env);
  await providers.sync(a,async()=>{});
  const tool=f.model.general_tools.find(t=>t.name==="request_callback");
  assert.equal(tool.url,origin+"/api/portal/tools/callback");
  assert.equal(f.model.general_tools.length,2);
  const {POST}=load("app/api/portal/tools/callback/route.ts",{
    "node:crypto":{timingSafeEqual},zod:{z},"@/lib/portal/providers":providers,
    "@/lib/portal/server":server,"@/lib/portal/profile":profile,
    "@/lib/portal/callback":load("lib/portal/callback.ts",{zod:{z},"./profile":profile}),
  },env);
  f.a=a;
  f.post=(args={},changes={},headers={})=>POST({
    headers:new Headers({...tool.headers,...headers}),
    json:async()=>({call,name:tool.name,args:{...note,confirmed:true,routine:true,...args},...changes}),
  });
  return f;
}

test("inbound tool requires pilot gates, dedicated authorization, readback and synced inbound identity",async()=>{
  const f=await inboundFixture();
  for(const headers of [{"X-Sara-Key":"0".repeat(64)},{"X-Sara-Tenant":"b".repeat(32)}])
    assert.equal((await f.post({},{},headers)).status,403);
  for(const args of [{confirmed:false},{routine:false},{tenant:"other"},{name:""},{phone:"123"}])
    assert.equal((await f.post(args)).status,400);
  for(const wrong of [{agent_id:"other"},{to_number:"another"},{direction:"outbound"},{call_type:"web_call"},{call_id:"../bad"}])
    assert.equal((await f.post({},{call:{...f.call,...wrong}})).body.saved,false);
  f.a.c.synced="old";
  assert.equal((await f.post()).status,403);
  delete f.env.SARA_INBOUND_CALLBACK_AGENT;
  assert.equal((await f.post()).status,404);
  assert.equal(f.reads+f.writes.length,0);
});

test("provider lookup rejects mismatches, ended calls and outage without writes",async()=>{
  const f=await inboundFixture();
  const live=f.live;
  for(const wrong of [{agent_id:"other"},{to_number:"another"},{direction:"outbound"},{call_type:"web_call"},{call_id:"other"},{call_status:"ended"}]){
    f.live={...live,...wrong};
    assert.equal((await f.post()).status,403);
  }
  f.offline=true;
  assert.equal((await f.post()).status,503);
  assert.equal(f.writes.length,0);
});

test("one sealed request per call, exact retries allowed, changes never silently accepted",async()=>{
  const f=await inboundFixture();
  assert.equal((await f.post()).body.saved,true);
  assert.equal((await f.post({phone:"+61491570006"})).body.saved,true);
  assert.equal((await f.post({issue:"Different"})).status,409);
  assert.equal(new Set(f.writes.map(w=>w.requestId)).size,1);
  assert.ok(z.string().uuid().safeParse(f.writes[0].requestId).success);
  assert.equal(f.writes[0].id,f.a.id);
  assert.equal(f.writes[0].revision,7);
  assert.doesNotMatch(JSON.stringify(f.writes),/Richmond|call_fixture|Alex/);
  f.empty=true;
  assert.equal((await f.post()).body.saved,false);
  f.fail=true;
  const result=await f.post();
  assert.equal(result.status,503);
  assert.doesNotMatch(JSON.stringify(result),/private|Alex/);
});

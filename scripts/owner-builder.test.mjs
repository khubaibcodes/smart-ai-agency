import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import ts from "typescript";
import { z } from "zod";

function load(path,modules,env={}){
  const source=readFileSync(new URL("../"+path,import.meta.url),"utf8");
  const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,
    target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
  const exports={};
  vm.runInNewContext(js,{exports,process:{env},require:id=>{
    if(!Object.hasOwn(modules,id))throw Error("Unexpected import "+id);
    return modules[id];
  }});
  return exports;
}
const profile=load("lib/portal/profile.ts",{zod:{z}});
const p={...profile.empty,business:"Fictional Test",industry:"Plumbing",services:"Leaking taps",
  greeting:"How can I help?",instructions:"Ask for the suburb",voice:"fixture-voice"};
const id="c".repeat(32);
const origin="https://example.invalid";
const mac=x=>createHash("sha256").update(x).digest("hex");
class Problem extends Error{constructor(message,status){super(message);this.status=status}}
function fixture(){
  const f={env:{NEXT_PUBLIC_SARA_MANAGED_CLIENTS:"yes",NEXT_PUBLIC_SARA_AGENT_BUILDER:"yes",
    SARA_RETELL_CHECKS:"yes",SARA_AGENT_BUILD_CLIENT:id},owner:true,revision:3,org:"fixture",
    config:{managedRetell:{name:"Test"},retell:"dummy-private",voices:[{id:p.voice,gender:"female",
      name:"Mock",accent:"Australian",url:"private-url"}]},events:[],writes:0,reads:0};
  class Fake {
    identity={retrieve:async()=>{f.reads++;return {org_id:f.org}}};
    voice={list:async()=>[{voice_id:p.voice,gender:"female",voice_name:"Mock",provider:"platform"}]};
    llm={create:async model=>{assert.equal(f.config.pendingCreation,"model");f.events.push("new model");
      f.model=model;return {llm_id:"m"}},
      update:async(key,model)=>{assert.equal(key,"m");f.events.push("edit model");f.model=model;return {llm_id:"m"}}};
    agent={create:async body=>{assert.equal(f.config.pendingCreation,"agent");f.events.push("new agent");
      if(f.interrupt)throw Error("dummy-private");f.agent=body;return {agent_id:"a"}},
      retrieve:async key=>({agent_id:key,response_engine:{type:"retell-llm",llm_id:f.link||"m"}}),
      update:async(key,body)=>{assert.equal(key,"a");f.events.push("edit agent");f.agent=body;return {agent_id:key}}};
  }
  const server={mac,origin,Problem,json:(body,status=200)=>({body,status}),session:()=>"test-session",
    account:async()=>({id:"owner",owner:f.owner}),open:key=>{assert.equal(key,id);return structuredClone(f.config)},
    seal:(key,c)=>{assert.equal(key,id);f.sealed=structuredClone(c);return "encrypted"},
    db:async(op,data)=>{
      if(data.revision!==f.revision||data.clientId!==id)throw new Problem("stale",409);
      if(op==="client_get")return {id,revision:f.revision,binding:mac("managed-org:fixture"),config:"encrypted"};
      assert.equal(op,"client_builder");assert.equal(data.config,"encrypted");
      assert.equal(data.binding,mac("managed-org:fixture"));
      if(f.conflict)throw new Problem("stale",409);
      f.config=f.sealed;f.revision++;f.writes++;
    }};
  const providers=load("lib/portal/providers.ts",{"./profile":profile,"./server":server,
    "retell-sdk":Fake,zod:{z}},f.env);
  const {POST}=load("app/api/portal/clients/builder/route.ts",{"@/lib/portal/profile":profile,
    "@/lib/portal/providers":providers,"@/lib/portal/server":server,zod:{z}},f.env);
  f.post=(data,from=origin)=>POST({headers:new Headers({origin:from,"content-type":"application/json"}),
    text:async()=>JSON.stringify({clientId:id,revision:f.revision,...data})});
  f.review=async (value=p)=>{
    const r=await f.post({op:"draft",profile:value});
    assert.equal(r.status,200);
    return {op:"build",confirmed:true,...r.body.approval};
  };
  return f;
}
test("draft is private and isolated from the current profile, no provider read or write",async()=>{
  const f=fixture();
  f.config.profile={...p,business:"Original"};
  delete f.env.SARA_AGENT_BUILD_CLIENT;
  await f.review();
  const view=await f.post({op:"load"});
  assert.equal(view.body.profile.business,p.business);
  assert.equal(view.body.approval,null);
  assert.equal(f.config.profile.business,"Original");
  assert.doesNotMatch(JSON.stringify(view),/dummy-private|private-url/);
  assert.equal(f.reads,0);
  assert.equal(f.events.length,0);
});
test("owner, origin, tenant, revision and field validation fail closed",async()=>{
  const f=fixture();
  f.owner=false;
  assert.equal((await f.post({op:"load"})).status,403);
  f.owner=true;
  assert.equal((await f.post({op:"load"},"https://wrong.invalid")).status,403);
  assert.equal((await f.post({op:"load",clientId:"b".repeat(32)})).status,409);
  for(const overrides of [{voice:"other"},{agent_id:"b"},{days:[1,1]},{end:8},{plan:"Pro"}])
    assert.equal((await f.post({op:"draft",profile:{...p,...overrides}})).status,400);
  delete f.env.NEXT_PUBLIC_SARA_AGENT_BUILDER;
  assert.equal((await f.post({op:"load"})).status,404);
  assert.equal(f.writes+f.reads,0);
});
test("explicit review creates once, only updates the same linked pair",async()=>{
  const f=fixture();
  const first=await f.review();
  const result=await f.post(first);
  assert.equal(result.status,200);
  assert.equal(result.body.existing,true);
  assert.match(f.model.general_prompt,/Ask for the suburb/);
  assert.equal(f.agent.voice_id,p.voice);
  assert.equal(f.agent.response_engine.llm_id,"m");
  assert.equal((await f.post(first)).status,409);
  const second=await f.review({...p,style:"Professional",speed:1.1});
  assert.equal((await f.post(second)).status,200);
  assert.deepEqual(f.events,["new model","new agent","edit model","edit agent"]);
  assert.equal(f.agent.voice_speed,1.1);
  assert.match(f.model.general_prompt,/Professional/);
  f.link="unrelated";
  assert.equal((await f.post(await f.review())).status,409);
  assert.equal(f.events.length,4);
});
test("approval cannot bypass booking, mismatched workspace, stale write or provider gates",async()=>{
  const f=fixture();
  assert.equal((await f.post(await f.review({...p,booking:true}))).status,409);
  const build=await f.review();
  assert.equal((await f.post({...build,confirmed:false})).status,400);
  assert.equal((await f.post({...build,expires:1})).status,409);
  assert.equal((await f.post({...build,agent:"injected"})).status,400);
  f.env.SARA_AGENT_BUILD_CLIENT="other";
  assert.equal((await f.post(build)).status,403);
  f.env.SARA_AGENT_BUILD_CLIENT=id;
  f.org="wrong";
  assert.equal((await f.post(build)).status,403);
  f.org="fixture";f.conflict=true;
  assert.equal((await f.post(build)).status,409);
  assert.equal(f.events.length,0);
});
test("phone links and outside agents block builds, interrupted creation remains reserved",async()=>{
  const f=fixture();
  const build=await f.review();
  for(const field of ["agent","llm","phone"]){
    f.config[field]="outside";
    assert.equal((await f.post(build)).status,403);
    delete f.config[field];
  }
  assert.equal(f.reads,0);
  f.interrupt=true;
  const result=await f.post(build);
  assert.equal(result.status,503);
  assert.doesNotMatch(JSON.stringify(result),/dummy-private/);
  assert.equal(f.config.builderBusy,true);
  assert.equal(f.config.pendingCreation,"agent");
  assert.equal((await f.post(build)).status,409);
  assert.deepEqual(f.events,["new model","new agent"]);
});

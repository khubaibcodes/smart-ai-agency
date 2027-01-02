import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import vm from "node:vm";
import ts from "typescript";
import { z } from "zod";

const source=readFileSync(new URL("../app/api/portal/clients/route.ts",import.meta.url),"utf8");
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const origin="https://example.invalid";
const id="a".repeat(32);
const target={clientId:id,revision:4};
const check={op:"check",...target,key:"mock-client-key"};
function fixture(){
  const env={NEXT_PUBLIC_SARA_MANAGED_CLIENTS:"yes",SARA_RETELL_CHECKS:"yes"};
  const owner={id:"f".repeat(32),email:"owner@example.invalid",owner:true,c:{}};
  const config={profile:{business:"Plumber"},agent:"agent1",llm:"model1",refresh:"private-data",phone:"existing-line"};
  const row={id,config:"sealed",revision:4,binding:null};
  const f={env,owner,row,config,operations:[],reads:0,org:"workspace-1",now:100};
  class Problem extends Error {}
  const server={origin,Problem,mac:x=>createHash("sha256").update(x).digest("hex"),
    session:()=>"mock-session",account:async()=>owner,json:(body,status=200)=>({status,body}),
    open:(key,value)=>{assert.equal(key,id);assert.equal(value,"sealed");return config},
    seal:(key,data)=>{assert.equal(key,id);f.stored=data;return "new-sealed"},
    db:async(op,data)=>{
      f.operations.push({op,data});
      if(op==="client_get")return row;
      if(op==="client_connect")return {id};
      if(op==="client_list")return {clients:[{id,revision:5,label:"Plumber",email:"test@example.invalid",
        enabled:true,checked:123,config:"private-data"}]};
      throw Error("unexpected operation");
    }};
  const api={
    identity:{retrieve:async()=>{f.reads++;return {org_id:f.org,org_name:"Demo workspace"}}},
    agent:{retrieve:async key=>({agent_id:key})},llm:{retrieve:async key=>({llm_id:key})}
  };
  const providers={client:()=>api,voices:async()=>[{id:"demo"}]};
  const modules={zod:{z},"@/lib/portal/server":server,"@/lib/portal/providers":providers,
    "@/lib/portal/profile":{agentSnapshot:()=>""}};
  const exports={};
  vm.runInNewContext(js,{exports,process:{env},Date:{now:()=>f.now},require:key=>{
    if(!Object.hasOwn(modules,key))throw Error("Unexpected module");
    return modules[key];
  }});
  f.post=(body,from=origin)=>exports.POST({headers:new Headers({origin:from,"content-type":"application/json"}),
    text:async()=>JSON.stringify(body)});
  f.api=api;
  f.providers=providers;
  f.confirm=async()=>{
    const {proof,expires}=(await f.post(check)).body.preview;
    return {...check,op:"connect",proof,expires,confirmed:true};
  };
  return f;
}
test("requires agency session, same origin, gates and explicit target",async()=>{
  const f=fixture();
  assert.equal((await f.post(check,"https://other.invalid")).status,403);
  assert.equal((await f.post({...check,ownerId:id})).status,400);
  assert.equal((await f.post({...check,clientId:f.owner.id})).status,403);
  f.owner.owner=false;
  for(const op of ["list","detail","create","access","name","check","connect"])
    assert.equal((await f.post({op})).status,403);
  f.owner.owner=true;
  delete f.env.NEXT_PUBLIC_SARA_MANAGED_CLIENTS;
  assert.equal((await f.post(check)).status,404);
  assert.equal(f.operations.length,0);
  f.env.NEXT_PUBLIC_SARA_MANAGED_CLIENTS="yes";
  delete f.env.SARA_RETELL_CHECKS;
  assert.equal((await f.post(check)).status,403);
  assert.equal(f.reads,0);
});
test("preview and detail redact secrets, connection preserves existing config",async()=>{
  const f=fixture();
  const detail=await f.post({...target,op:"detail"});
  assert.equal(detail.body.detail.agent,true);
  assert.doesNotMatch(JSON.stringify(detail),/private-data|existing-line|agent1/);
  const preview=await f.post(check);
  assert.equal(preview.body.preview.count,1);
  assert.doesNotMatch(JSON.stringify(preview),/mock-client-key/);
  assert.ok(!f.stored);
  const res=await f.post(await f.confirm());
  assert.equal(res.status,200);
  assert.equal(f.stored.retell,check.key);
  assert.equal(f.stored.refresh,f.config.refresh);
  assert.equal(f.stored.phone,f.config.phone);
  assert.equal(f.stored.agent,f.config.agent);
  assert.equal(f.stored.managedRetell.name,"Demo workspace");
  assert.doesNotMatch(JSON.stringify([res,f.operations]),/mock-client-key|private-data|existing-line/);
  assert.equal(f.operations.filter(x=>x.op==="client_connect").length,1);
});
test("stale, unconfirmed, mismatched or expired previews never write",async()=>{
  const f=fixture();
  const data=await f.confirm();
  assert.equal((await f.post({...data,confirmed:false})).status,400);
  assert.equal((await f.post({...data,key:"different-key"})).status,409);
  f.now=data.expires;
  assert.equal((await f.post(data)).status,409);
  f.row.binding="other";
  assert.equal((await f.post(check)).status,409);
  f.row.binding=null;
  f.row.revision++;
  assert.equal((await f.post(check)).status,409);
  assert.ok(!f.stored);
});
test("wrong organization, pending setup and provider errors fail closed",async()=>{
  const f=fixture();
  f.owner.c.retell="agency";
  assert.equal((await f.post(check)).status,409);
  delete f.owner.c.retell;
  f.config.pendingCreation="agent";
  assert.equal((await f.post(check)).status,409);
  delete f.config.pendingCreation;
  f.providers.voices=async()=>[];
  assert.equal((await f.post(check)).status,422);
  f.api.agent.retrieve=async()=>{throw Error("private-data")};
  const result=await f.post(check);
  assert.equal(result.status,422);
  assert.doesNotMatch(JSON.stringify(result),/private-data/);
  assert.ok(!f.stored);
});

test("managed clients cannot bypass the dashboard through the self-service handler",async()=>{
  const handler=readFileSync(new URL("../app/api/portal/route.ts",import.meta.url),"utf8");
  const output=ts.transpileModule(handler,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  const exports={};
  let attempts=0;
  const forbidden=()=>{attempts++;throw Error()};
  class Problem extends Error{constructor(message,status){super(message);this.status=status}}
  const modules={
    "node:crypto":{},"next/server":{},zod:{z},"@/lib/portal/calendar":{},"@/lib/portal/profile":{},
    "@/lib/portal/server":{origin,session:()=>"mock",Problem,failure:e=>e.status,
      account:async()=>({revision:1,c:{managedRetell:{name:"managed"}}}),save:forbidden},
    "@/lib/portal/providers":{client:forbidden,voices:forbidden,verifyLine:forbidden,sync:forbidden},
  };
  vm.runInNewContext(output,{exports,require:id=>modules[id]});
  for(const op of ["sync","retell","activate"]){
    const status=await exports.POST({headers:new Headers({origin,"content-type":"application/json"}),
      text:async()=>JSON.stringify({op,revision:1,key:"simulated-input"})});
    assert.equal(status,403);
  }
  assert.equal(attempts,0);
});

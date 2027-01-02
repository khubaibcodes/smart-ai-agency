import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { z } from "zod";

function load(path,modules,env={}) {
  const exports={};
  const source=readFileSync(new URL("../"+path,import.meta.url),"utf8");
  const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
  vm.runInNewContext(js,{exports,process:{env},require:id=>{
    if(!Object.hasOwn(modules,id))throw Error("Unexpected import");
    return modules[id];
  }});
  return exports;
}

const agency=load("lib/portal/agency.ts",{zod:{z}});
const values={subscription:29900,setup:49900,retell:8200,twilio:1400,other:400,budget:12500};
const save={op:"save",clientId:"a".repeat(32),month:"2026-09",revision:0,values};
const origin="https://example.invalid";

test("gross profit and margin separate setup from recurring, skip missing clients",()=>{
  const t=agency.totals([{values},{values:null},{values:{...values,setup:0,budget:null}}]);
  assert.equal(t.recorded,2);
  assert.equal(t.alerts,1);
  assert.equal(t.subscription,59800);
  assert.equal(t.setup,49900);
  assert.equal(t.revenue,109700);
  assert.equal(t.spend,20000);
  assert.equal(t.profit,89700);
  assert.equal(t.margin,89700*100/109700);
  assert.equal(agency.totals([]).margin,null);
});
test("budget boundaries, negative profit and zero revenue",()=>{
  for(const [budget,alert] of [[null,null],[12501,null],[12500,"Near budget"],[10000,"At budget"],[9999,"Over budget"],[0,"Over budget"]])
    assert.equal(agency.summarize({...values,budget}).alert,alert);
  const t=agency.totals([{values:{...values,subscription:0,setup:0,budget:null}}]);
  assert.equal(t.alerts,1);
  assert.equal(t.margin,null);
  assert.equal(t.profit,-10000);
});

function fixture(enabled=true){
  const calls=[];
  const server={origin,session:()=>"session",account:async()=>({id:"owner",owner:true}),
    json:(body,status=200)=>({status,body}),failure:()=>({status:503}),
    seal:(scope,v)=>{server.saved={scope,v};return "opaque"},
    open:(scope,key)=>{assert.equal(scope,server.saved.scope);assert.equal(key,"opaque");return server.saved.v},
    db:async(op,d)=>{
      calls.push({op,d});
      return {entries:[{clientId:d.clientId,email:"client@example.invalid",enabled:true,revision:1,updated:100,payload:d.payload}]};
    },
  };
  const {POST}=load("app/api/portal/agency/route.ts",{zod:{z},"@/lib/portal/server":server,
    "@/lib/portal/agency":agency},enabled?{NEXT_PUBLIC_SARA_AGENCY_LEDGER:"yes"}:{});
  const post=(data,from=origin)=>POST({headers:new Headers({origin:from,"content-type":"application/json"}),
    text:async()=>JSON.stringify(data)});
  return {post,calls,server};
}
test("owner access, origin, feature gate, strict inputs and stale data",async()=>{
  assert.equal((await fixture(false).post(save)).status,404);
  const {post,server,calls}=fixture();
  assert.equal((await post(save,"https://wrong.invalid")).status,403);
  for(const d of [{month:"2026-00"},{revision:-1},{ownerId:"other"},{values:{...values,retell:-1}},
    {values:{...values,twilio:0.5}},{values:{...values,setup:1000000000}},{clientId:"unknown"}])
    assert.equal((await post({...save,...d})).status,400);
  server.account=async()=>({owner:false});
  assert.equal((await post(save)).status,403);
  assert.equal((await post({op:"month",month:save.month})).status,403);
  assert.equal(calls.length,0);
});
test("sealed client-month storage, mismatched records fail closed",async()=>{
  const {post,server,calls}=fixture();
  const r=await post(save);
  assert.equal(r.body.entries[0].values.setup,49900);
  assert.equal(r.body.entries[0].payload,undefined);
  assert.equal(calls[0].op,"agency_save");
  assert.equal(calls[0].d.ownerId,"owner");
  assert.equal(calls[0].d.payload,"opaque");
  assert.equal(calls[0].d.values,undefined);
  assert.equal(server.saved.scope,"agency:owner:2026-09:"+save.clientId);
  const db=server.db;
  server.db=(op,d)=>db(op,{...d,clientId:"b".repeat(32)});
  assert.equal((await post(save)).status,503);
});

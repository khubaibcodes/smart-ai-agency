import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { z } from "zod";
import { sign,verify } from "retell-sdk";
import {createHash} from "node:crypto";

const id="a".repeat(32),origin="https://example.invalid";
const call={call_type:"phone_call",direction:"inbound",agent_id:"test",to_number:"destination",
  call_id:"call_example",start_timestamp:1767225600000,call_cost:{combined_cost:12.5678},
  call_analysis:{call_summary:"Leaking tap",custom_analysis_data:{enquiry:true}},transcript:"excluded"};
function setup(){
  const env={NEXT_PUBLIC_SARA_CALL_SYNC:"yes",SARA_RETELL_SYNC_CLIENTS:id};
  const writes=[];
  const a={id,revision:3,c:{agent:"test",managedRetell:{},phone:"destination",retell:"offline-example"}};
  const server={account:async()=>a,json:(data,status=200)=>({data,status}),origin,session:()=>"mock",
    db:async(op,data)=>{writes.push({op,data});return {calls:[]}},
    mac:x=>createHash("sha256").update(x).digest("hex"),seal:()=> "opaque",failure:()=>({status:503})};
  function load(path){
    const exports={};
    const source=readFileSync(new URL("../"+path,import.meta.url),"utf8");
    const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
    vm.runInNewContext(js,{exports,URL,process:{env},require:k=>({"retell-sdk":{verify},"@/lib/portal/server":server,zod:{z}})[k]});
    return exports;
  }
  const handler=load("app/api/portal/retell-events/route.ts").POST;
  async function post(changes={},event="call_analyzed",bad=false){
    const body=JSON.stringify({event,call:{...call,...changes}},null,2);
    return handler(new Request(origin+"?client="+id,{method:"POST",body,headers:{
      "x-retell-signature":await sign(body+(bad?" ":""),"offline-example")}}));
  }
  return {post,env,a,writes,load,server};
}

test("signed raw event stores only scoped data, no recordings or transcripts",async()=>{
  const {post,writes,server}=setup();
  server.seal=(key,data)=>{
    assert.ok(key.startsWith("call:"+id+":"));assert.equal(data.summary,"Leaking tap");assert.equal(data.enquiry,true);
    return "opaque";
  };
  assert.equal((await post()).status,200);
  assert.equal(writes[0].data.micros,125678);
  assert.equal(writes[0].data.details,"opaque");
  assert.doesNotMatch(JSON.stringify(writes),/excluded|destination|Leaking tap|call_example/);
  await post({call_cost:null,call_analysis:null},"call_ended");
  assert.equal(writes[1].data.micros,null);
  assert.equal(writes[1].data.ref,writes[0].data.ref);
});

test("fail closed on invalid signature, other calls, disabled sync and storage failure",async()=>{
  const {post,writes,env,server}=setup();
  assert.equal((await post({},"call_analyzed",true)).status,403);
  for(const change of [{direction:"outbound"},{call_type:"web_call"},{agent_id:"other"},{to_number:"wrong"}])
    await post(change);
  await post({},"call_started");
  assert.equal((await post({call_cost:{combined_cost:-1}})).status,400);
  assert.equal(writes.length,0);
  server.db=async()=>{throw Error("internal")};
  assert.equal((await post()).status,503);
  env.SARA_RETELL_SYNC_CLIENTS="";
  assert.equal((await post()).status,404);
  env.NEXT_PUBLIC_SARA_CALL_SYNC="";
  assert.equal((await post()).status,404);
});

test("history session chooses tenant, only owner can inspect another client",async()=>{
  const {load,a,writes}=setup();
  const route=load("app/api/portal/history/route.ts");
  const request=body=>route.POST(new Request(origin,{method:"POST",headers:{origin},body:JSON.stringify(body)}));
  const clientId="b".repeat(32);
  assert.equal((await request({clientId})).status,403);
  await request({});
  assert.equal(writes[0].data.tenant,id);
  a.owner=true;
  await request({clientId});
  assert.equal(writes[1].data.tenant,clientId);
});

test("cost floor never stacks charges and feeds margin and alerts",()=>{
  const agency=setup().load("lib/portal/agency.ts");
  const values={subscription:1000,setup:0,retell:200,twilio:100,other:0,budget:500};
  const row={values,usage:{cents:600}};
  assert.equal(agency.totals([row]).profit,300);
  assert.equal(agency.totals([row]).alerts,1);
  row.usage.cents=100;
  assert.equal(agency.totals([row]).profit,700);
  assert.equal(values.retell,200);
});

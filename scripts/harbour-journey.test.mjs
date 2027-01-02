import test from "node:test";
import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {createInterface} from "node:readline";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import crypto from "node:crypto";
import vm from "node:vm";
import ts from "typescript";
import {z} from "zod";
import {sign,verify} from "retell-sdk";

test("Harbour Tap · owner onboarding through client payment, service and reconciliation",async t=>{
  const proc=spawn(process.platform==="win32"?"python":"python3",["-B","journey_fixture.py"],{
    cwd:fileURLToPath(new URL("../cloud/sara/",import.meta.url)),windowsHide:true,stdio:["pipe","pipe","inherit"]});
  const lines=createInterface({input:proc.stdout})[Symbol.asyncIterator]();
  t.after(()=>proc.stdin.end());
  async function workerResponse(payload){
    proc.stdin.write(JSON.stringify(payload)+"\n");
    const line=await lines.next();
    assert.ok(!line.done,"SQLite fixture stopped at "+payload.op);
    const [status,data]=JSON.parse(line.value);
    return Response.json(data,{status});
  }
  const env={SARA_RETELL_CHECKS:"yes",SARA_PAYMENT_INSTRUCTIONS:"Offline simulation"};
  for(const feature of ["BILLING","SUBSCRIPTIONS","AGENCY_LEDGER","MANAGED_CLIENTS","AGENT_BUILDER",
    "CALL_SYNC","CALLBACKS","CALLBACK_ANALYTICS"])env["NEXT_PUBLIC_SARA_"+feature]="yes";
  const mods={zod:{z},"node:crypto":crypto,"server-only":{},"next/server":{NextResponse:Response},
    "@/lib/sara-worker":{bridgeKey:()=>"offline-only",workerResponse}};
  function load(file){
    const source=readFileSync(new URL("../"+file+".ts",import.meta.url),"utf8");
    const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,
      module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText;
    const exports={};
    vm.runInNewContext(js,{exports,Buffer,URL,URLSearchParams,AbortSignal,
      fetch:async(url,init)=>{
        assert.equal(url,"https://www.googleapis.com/calendar/v3/calendars/primary/events");
        assert.equal(init.method,"POST");
        calendarWrites++;
        return Response.json({...JSON.parse(init.body),status:"confirmed"});
      },process:{env},require:id=>{
      assert.ok(Object.hasOwn(mods,id),"Unmocked import "+id);return mods[id];
    }});
    return exports;
  }
  const lib=name=>mods["@/lib/portal/"+name]=mods["./"+name]=load("lib/portal/"+name);
  const profile=lib("profile"),server=lib("server");
  const phone="+12025550123",key="fictional-workspace",email="harbour@example.invalid";
  const call={agent_id:"agent_fixture",call_id:"call_fixture",call_type:"phone_call",direction:"inbound",
    to_number:phone,start_timestamp:1768000000000,duration_ms:60000};
  let agentCount=0,calendarWrites=0,model;
  class Provider {
    identity={retrieve:async()=>({org_id:"fixture_org",org_name:"Harbour Tap Plumbing"})};
    voice={list:async()=>[{voice_id:"fixture",voice_name:"Mock",gender:"female",provider:"platform"}]};
    llm={create:async body=>{model=body;return {llm_id:"model_fixture"}},
      update:async(id,body)=>{model=body;return {llm_id:id}}};
    agent={create:async body=>{assert.equal(body.voice_id,"fixture");agentCount++;return {agent_id:call.agent_id}},
      retrieve:async id=>({agent_id:id,response_engine:{type:"retell-llm",llm_id:"model_fixture"}}),
      update:async id=>({agent_id:id})};
    call={retrieve:async()=>({...call,call_status:"ongoing"})};
  }
  mods["retell-sdk"]=Provider;
  lib("providers");
  mods["retell-sdk"]={verify};
  server.external=async url=>{
    if(url.endsWith("/token"))return {access_token:"mock"};
    if(url.endsWith("/freeBusy"))return {calendars:{primary:{busy:[]}}};

    throw Error("Unmocked request");
  };
  lib("booking");lib("calendar");lib("callback");lib("subscriptions");
  const agency=lib("agency");
  const cache={};
  async function post(path,body,user="owner",status=200,headers={}){
    const handler=cache[path]??=load("app/api/portal/"+path.split("?")[0]+"/route").POST;
    const req=new Request("https://example.invalid/"+path,{method:"POST",headers:{origin:server.origin,
      "content-type":"application/json",...headers},body:JSON.stringify(body)});
    req.cookies={get:()=>({value:user})};
    const res=await handler(req);
    assert.equal(res.status,status,path+" / "+(body.op||body.name||body.event));
    return res.json();
  }
  const owner=server.mac("session:owner"),session=server.mac("session:client");
  await server.db("fixture_owner",{session:owner});
  const created=await post("clients",{op:"create",email,label:"Harbour Tap Plumbing"});
  const id=created.selected;
  assert.equal(created.clients[0].id,id);
  await server.db("request",{email,digest:"dummy",code:"fixture",bucket:"local"});
  await server.db("verify",{email,digest:"dummy",session});
  Object.assign(env,{SARA_AGENT_BUILD_CLIENT:id,SARA_RETELL_SYNC_CLIENTS:id,
    SARA_INBOUND_CALLBACK_AGENT:call.agent_id,SARA_INBOUND_CALLBACK_TENANT:id});
  const target={clientId:id,revision:0};
  const check={...target,key,op:"check"};
  const {proof,expires}=(await post("clients",check)).preview;
  await post("clients",{...check,op:"connect",proof,expires,confirmed:true});
  const account=()=>server.account({session});
  const saveFixture=async fields=>{
    const a=await account();Object.assign(a.c,fields);await server.save(a,session);
  };
  // Simulate an approved calendar link. No OAuth, telephony or real credentials.
  await saveFixture({refresh:"offline"});
  const draft=await post("clients/builder",{op:"draft",clientId:id,revision:(await account()).revision,
    profile:{...profile.empty,business:"Harbour Tap Plumbing",industry:"Plumbing",services:"Tap repairs",
      greeting:"How can I help?",instructions:"Ask for the suburb.",voice:"fixture",booking:true}});
  await post("clients/builder",{op:"build",clientId:id,revision:draft.revision,confirmed:true,...draft.approval});
  assert.equal(agentCount,1);
  const detail=async()=> (await post("clients",{op:"detail",clientId:id,revision:(await account()).revision})).detail;
  assert.equal((await detail()).synced,true);
  assert.equal((await detail()).review.plan,null);
  assert.equal((await detail()).review.blocker,"package");
  assert.ok(!model.general_tools.some(t=>t.name==="request_callback"));
  env.SARA_STAGE_CALLBACK_TOOL="yes";
  const edit=await post("clients/builder",{op:"draft",clientId:id,revision:(await account()).revision,
    profile:draft.profile});
  assert.equal(edit.stageCallbacks,true);
  const update={op:"build",clientId:id,revision:edit.revision,confirmed:true,...edit.approval};
  env.SARA_INBOUND_CALLBACK_AGENT="different";
  await post("clients/builder",update,"owner",409);
  env.SARA_INBOUND_CALLBACK_AGENT=call.agent_id;
  await post("clients/builder",update);
  assert.equal(agentCount,1);
  assert.equal((await detail()).callbackStaged,true);
  const month="2026-01";
  await post("subscriptions",{op:"save",clientId:id,month,revision:0,status:"Active",plan:"Growth",
    fee:29900,minutes:500,budget:5000});
  await server.db("fixture_renew",{});
  await server.db("fixture_renew",{});
  const bills=await post("billing",{op:"list"},"client");
  assert.equal(bills.invoices.length,1);
  assert.equal(bills.invoices[0].guard,undefined);
  const invoice=bills.invoices[0].invoice;
  const payment={invoice,reference:"MOCK-TRANSFER"};
  await post("billing",{...payment,op:"submit",revision:1},"client");
  const confirm={...payment,op:"confirm",revision:2,amount:29900};
  await post("billing",confirm,"client",403);
  await post("billing",confirm);
  await post("billing",confirm,"owner",409);
  assert.equal((await detail()).review.invoice,"Paid");
  assert.equal((await detail()).review.blocker,null);
  const attempt={session,tenant:id,revision:(await account()).revision,approval:"offline",
    start:1768000000,end:1768000300};
  assert.ok((await server.db("reserve_voice",attempt)).reserved);
  await assert.rejects(server.db("reserve_voice",attempt));
  const tool=(path,data,status=200)=>{
    const registered=model.general_tools.find(t=>t.name===data.name);
    assert.ok(registered,"Agent must actually have the "+data.name+" tool");
    assert.equal(registered.url,server.origin+"/api/portal/"+path);
    return post(path,{call,...data},"client",status,registered.headers);
  };
  const args={name:"Demo Caller",phone:"+12025550111",confirmed:true};
  const cb={name:"request_callback",args:{...args,routine:true,area:"Wellington",issue:"Leaking tap",window:"Morning"}};
  await tool("tools/callback",cb,403);
  // Inject a simulated pre-linked line and call. No actual routing or test token.
  await saveFixture({phone});
  assert.ok((await tool("tools/callback",cb)).saved);
  const available=await tool("tools",{name:"availability"});
  const slot=available.slots[0].slot;
  assert.ok((await tool("tools",{name:"book",args:{...args,slot}})).confirmed);
  // A repeated tool request for the same call must reuse its reservation.
  assert.ok((await tool("tools",{name:"book",args:{...args,slot}})).confirmed);
  assert.equal(calendarWrites,1);
  const event={event:"call_analyzed",call:{...call,call_analysis:{call_summary:"Tap repair requested."},
    call_cost:{combined_cost:25.4}}};
  const signature=await sign(JSON.stringify(event),key);
  for(let n=0;n<2;n++)await post("retell-events?client="+id,event,"client",200,{"x-retell-signature":signature});
  const history=async()=> (await post("history",{},"client")).calls;
  const calls=await history();
  assert.equal(calls.length,1);
  assert.equal(calls[0].slot,slot);
  assert.equal(calls[0].callback,"Open");
  const viewer=email;
  const requestId=(await post("callbacks",{op:"list",viewer},"client")).items[0].requestId;
  await post("callbacks",{op:"done",viewer,requestId},"client");
  const jobs=await post("callbacks",{op:"job",viewer,requestId,
    job:{version:0,outcome:"won",currency:"NZD",cents:16000}},"client");
  assert.equal(jobs.report[0].won,1);
  assert.equal((await history())[0].callback,"Done");
  const review=(await detail()).review;
  assert.equal(review.calls,1);
  assert.ok(review.matched&&review.budget);
  const ledger=(await post("agency",{op:"month",month})).entries[0];
  assert.equal(ledger.received,29900);
  const values={subscription:ledger.received,setup:0,retell:0,twilio:0,other:0,budget:5000};
  const result=await post("agency",{op:"save",month,clientId:id,revision:0,values});
  assert.equal(agency.totals(result.entries).profit,29875);
  await post("agency",{op:"month",month},"client",403);
  await post("clients",{op:"access",clientId:id,enabled:false,revision:(await account()).revision});
  await post("billing",{op:"list"},"client",401);
});

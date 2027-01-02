import {test} from "node:test";
import assert from "node:assert/strict";
import ts from "typescript";
import vm from "node:vm";
import {readFileSync} from "node:fs";
import {z} from "zod";

function load(path,modules,env={}){
  const src=readFileSync(new URL("../"+path,import.meta.url),"utf8");
  const js=ts.transpileModule(src,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
  const exports={};
  vm.runInNewContext(js,{exports,process:{env},require:key=>modules[key]});
  return exports;
}
const lib=load("lib/portal/subscriptions.ts",{zod:{z}});
const origin="https://example.invalid";
const clientId="a".repeat(32);
const plan={fee:29900,minutes:500,plan:"Growth",status:"Active",budget:10000,revision:1};
const save={...plan,op:"save",clientId,month:"2026-01"};
const row={plan:{...plan,updated:1},clientId,email:"test@example.invalid",label:null,enabled:true,
  usage:{calls:1,ms:120000,incomplete:false,micros:10000,missing:0}};
function setup(owner=false){
  const env={NEXT_PUBLIC_SARA_SUBSCRIPTIONS:"yes"};
  const writes=[];
  const server={origin,session:()=>"mock",account:async()=>({id:"viewer",owner}),
    db:async(op,data)=>{writes.push({op,data});return {month:save.month,reset:1769904000,clients:[row]}},
    failure:()=>({status:503}),json:(data,status=200)=>({data,status})};
  const route=load("app/api/portal/subscriptions/route.ts",{"@/lib/portal/server":server,"@/lib/portal/subscriptions":lib},env);
  const post=(input,site=origin)=>route.POST(new Request(origin,{method:"POST",headers:{origin:site,"content-type":"application/json"},body:JSON.stringify(input)}));
  return {env,writes,post};
}
test("non-owner responses strip financial and roster fields even on excessive bridge data",async()=>{
  const {writes,post}=setup();
  assert.equal((await post(save)).status,403);
  assert.equal((await post({op:"list",clientId})).status,400);
  assert.equal(writes.length,0);
  const res=await post({op:"list"});
  assert.equal(res.status,200);
  assert.doesNotMatch(JSON.stringify(res.data),/micros|budget|email|clientId|missing/);
  assert.equal(res.data.clients[0].plan.fee,29900);
});
test("flag, origin, validation and owner write scope",async()=>{
  const {env,post,writes}=setup(true);
  assert.equal((await post(save,"https://wrong.invalid")).status,403);
  for(const changes of [{viewer:"fake"},{minutes:0},{fee:2.1},{budget:-1},{status:"Live"},{revision:-1}])
    assert.equal((await post({...save,...changes})).status,400);
  const result=await post(save);
  assert.equal(result.status,200);
  assert.equal(result.data.clients[0].plan.budget,10000);
  assert.equal(writes[0].op,"subscription_save");
  assert.equal(writes[0].data.viewer,"viewer");
  env.NEXT_PUBLIC_SARA_SUBSCRIPTIONS="";
  assert.equal((await post(save)).status,404);
  assert.equal(writes.length,1);
});
test("minute and micro-USD thresholds use actual values before display rounding",()=>{
  const check=usage=>lib.warning({...row,usage:{...row.usage,...usage}});
  assert.equal(check({ms:23999999,micros:79999999}),"");
  assert.equal(check({ms:24000000}),"Near limit");
  assert.equal(check({micros:80000000}),"Near limit");
  assert.equal(check({ms:30000000}),"Minutes used up");
  assert.equal(check({micros:100000000}),"Budget reached");
  assert.equal(check({missing:1}),"Usage incomplete");
  assert.equal(lib.warning({...row,plan:{...plan,budget:0}}),"Budget reached");
});

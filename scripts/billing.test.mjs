import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import ts from "typescript";
import vm from "node:vm";
import {z} from "zod";

const source=readFileSync(new URL("../app/api/portal/billing/route.ts",import.meta.url),"utf8");
const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
const origin="https://example.invalid";
const invoice="a".repeat(32);
const submit={op:"submit",invoice,revision:1,reference:"mock-id_123"};
const confirm={...submit,op:"confirm",amount:14900};
function setup(owner=false){
  const env={NEXT_PUBLIC_SARA_BILLING:"yes",SARA_PAYMENT_INSTRUCTIONS:"Mock transfer only"};
  const writes=[],exports={};
  const sample={invoice,month:"2026-01",revision:1,customer:"mock@example.invalid",amount:14900,
    issued:100,due:200,paid:null,plan:"Starter",minutes:200,state:"Due",digest:"private",
    guard:{held:0,reserve:40,remaining:4500,blocked:true}};
  const server={origin,session:()=>"session",account:async()=>({id:"viewer",owner}),
    mac:value=>{assert.equal(value,"payment:MOCK-ID_123");return "digest-only"},
    db:async(op,payload)=>{writes.push({op,payload});return {current:sample.month,month:sample.month,renewal:500,invoices:[sample]}},
    json:(data,status=200)=>({data,status}),failure:()=>({status:503})};
  vm.runInNewContext(js,{exports,process:{env},require:id=>({"@/lib/portal/server":server,zod:{z}})[id]});
  const post=(body,site=origin)=>exports.POST(new Request(origin,{method:"POST",headers:{origin:site,"content-type":"application/json"},body:JSON.stringify(body)}));
  return {env,writes,post};
}
test("client submission carries only a keyed reference and session identity",async()=>{
  const {post,writes,env}=setup();
  const result=await post(submit);
  assert.equal(result.status,200);
  assert.equal(writes[0].payload.digest,"digest-only");
  assert.equal(writes[0].payload.viewer,"viewer");
  assert.doesNotMatch(JSON.stringify(writes),/mock-id/i);
  assert.doesNotMatch(JSON.stringify(result),/guard|remaining|digest/);
  env.SARA_PAYMENT_INSTRUCTIONS="";
  assert.equal((await post(submit)).status,409);
});
test("reject forged billing, role and origin changes",async()=>{
  const {post,writes,env}=setup();
  for(const command of [confirm,{op:"issue",month:"2026-01"},{op:"reject",invoice,revision:1}])
    assert.equal((await post(command)).status,403);
  for(const change of [{tenant:"other"},{amount:1},{reference:"x"},{paid:123},{digest:"a"}])
    assert.equal((await post({...submit,...change})).status,400);
  assert.equal((await post(submit,"https://untrusted.invalid")).status,403);
  env.NEXT_PUBLIC_SARA_BILLING="";
  assert.equal((await post(submit)).status,404);
  assert.equal(writes.length,0);
});
test("owner confirmation checks amount and receives private controls",async()=>{
  const {post,writes}=setup(true);
  assert.equal((await post(submit)).status,403);
  assert.equal((await post({...confirm,amount:2.5})).status,400);
  const r=await post(confirm);
  assert.equal(r.status,200);
  assert.equal(r.data.invoices[0].guard.reserve,40);
  assert.equal(writes[0].op,"billing_confirm");
  assert.equal(writes[0].payload.amount,14900);
});

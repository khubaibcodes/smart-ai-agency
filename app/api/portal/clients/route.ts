import type { NextRequest } from "next/server";
import { z } from "zod";
import { account, db, json, mac, open, origin, Problem, seal, session, type Account } from "@/lib/portal/server";
import { client, voices } from "@/lib/portal/providers";
import { agentSnapshot } from "@/lib/portal/profile";

const id=z.string().regex(/^[a-f0-9]{32}$/);
const label=z.string().trim().min(1).max(100).regex(/^[^<>\p{Cc}]+$/u);
const revision=z.number().int().nonnegative();
const target={clientId:id,revision};
const email=z.string().trim().toLowerCase().email().max(254);
const key=z.string().trim().min(10).max(300).regex(/^[!-~]+$/).optional();
const input=z.discriminatedUnion("op",[
  z.strictObject({op:z.literal("list")}),
  z.strictObject({op:z.literal("create"),email,label}),
  z.strictObject({op:z.literal("name"),...target,label}),
  z.strictObject({op:z.literal("access"),...target,enabled:z.boolean()}),
  z.strictObject({op:z.literal("detail"),...target}),
  z.strictObject({op:z.literal("check"),...target,key}),
  z.strictObject({op:z.literal("connect"),...target,key,proof:z.string().regex(/^[a-f0-9]{64}$/),
    expires:z.number().int(),confirmed:z.literal(true)}),
]);
const clients=z.array(z.object({id,email,label:label.nullable(),revision,enabled:z.boolean(),checked:z.number().int().nullable()}));
const fail=(status:number,error:string)=>json({error},status);

export async function POST(req:NextRequest){
  if(process.env.NEXT_PUBLIC_SARA_MANAGED_CLIENTS!=="yes")return json({},404);
  if(req.headers.get("origin")!==origin||req.headers.get("content-type")?.split(";")[0].trim()!=="application/json")
    return json({},403);
  try{
    const s=session(req);
    const owner=await account({session:s});
    if(owner.owner!==true)return json({},403);
    const raw=await req.text();
    if(raw.length>2048)return json({},413);
    let body:unknown;
    try{body=JSON.parse(raw)}catch{return json({},400)}
    const parsed=input.safeParse(body);
    if(!parsed.success)return fail(400,"Check the fields and try again.");
    const d=parsed.data;
    const auth={session:s,ownerId:owner.id};
    const roster=async(selected?:string)=>{
      const result=await db("client_list",auth);
      return json({clients:clients.parse(result.clients),selected,checks:process.env.SARA_RETELL_CHECKS==="yes"});
    };
    if(d.op==="list")return await roster();
    if(d.op==="create"){
      if(d.email===owner.email)return fail(400,"Use a separate client address.");
      const result=await db("client_create",{...auth,label:d.label,email:d.email});
      return await roster(result.id);
    }
    if(d.clientId===owner.id)return json({},403);
    const ctx={...auth,clientId:d.clientId,revision:d.revision};
    if(d.op==="name"||d.op==="access"){
      if(d.op==="name")await db("client_name",{...ctx,label:d.label});
      else await db("client_access",{...ctx,enabled:d.enabled});
      return await roster(d.clientId);
    }
    const row=await db("client_get",{...ctx,review:d.op==="detail"&&process.env.NEXT_PUBLIC_SARA_BILLING==="yes"});
    if(row.id!==d.clientId||row.revision!==d.revision)return json({},409);
    const c:Account["c"]=row.config?open(row.id,row.config):{};
    if(d.op==="detail")return json({detail:{
      review:row.review?z.object({
        month:z.string(),plan:z.string().nullable(),status:z.string().nullable(),invoice:z.string().nullable(),
        matched:z.boolean(),older:revision,calls:revision,budget:z.boolean(),
        blocker:z.enum(["package","billing","reserve","rollover","unreconciled","minutes","cost","review"]).nullish(),
      }).parse(row.review):undefined,
      booking:!!c.profile?.booking,
      callbackStaged:!!c.callbackStaged,
      syncAllowed:process.env.NEXT_PUBLIC_SARA_CALL_SYNC==="yes"&&
        !!process.env.SARA_RETELL_SYNC_CLIENTS?.split(",").some(value=>value.trim()===d.clientId),
      business:c.profile?.business||"",agent:!!c.agent,profile:!!c.profile,
      synced:!!c.profile && !!c.agent && agentSnapshot(c.profile)===c.synced,
      connected:!!c.retell,managed:!!row.binding,voices:c.voices?.length??0,
      calendar:!!c.refresh,phone:!!c.phone,pending:!!c.pendingCreation||!!c.builderBusy,
      organization:c.managedRetell?.name||"",
    }});
    if(process.env.SARA_RETELL_CHECKS!=="yes")return fail(403,"Provider checks are disabled.");
    if(c.pendingCreation||c.builderBusy)return fail(409,"Resolve the pending agent setup first.");
    const secret=d.key??c.retell;
    if(!secret)return fail(400,"Enter a dedicated client key.");
    const expires=d.op==="check"?Date.now()+300000:d.expires;
    // The receipt only confirms a preview. Revalidate both the session and provider on save.
    let verified;
    try{
      const api=client(secret);
      const identity=await api.identity.retrieve();
      const org=z.string().min(1).max(200).parse(identity.org_id);
      const name=label.parse(identity.org_name);
      const binding=mac("managed-org:"+org);
      if(row.binding && row.binding!==binding)return fail(409,"This key belongs to a different organization.");
      if(!row.binding && c.retell && c.retell!==secret && (await client(c.retell).identity.retrieve()).org_id!==org)
        return fail(409,"Use the original client organization.");
      if(owner.c.retell && (await client(owner.c.retell).identity.retrieve()).org_id===org)
        return fail(409,"Use a dedicated client workspace, separate from the agency.");
      if(c.agent && (await api.agent.retrieve(c.agent)).agent_id!==c.agent)throw Error();
      if(c.llm && (await api.llm.retrieve(c.llm)).llm_id!==c.llm)throw Error();
      const library=await voices(secret);
      if(!library.length)return fail(422,"No compatible voices found.");
      const proof=mac(JSON.stringify(["client-preview",s,row.id,row.revision,expires,org,name,secret]));
      verified={name,binding,library,proof};
    }catch{
      return fail(422,"Could not verify identity, voices or linked resources. Check access and try again.");
    }
    const {name,binding,library,proof}=verified;
    if(d.op==="check")return json({preview:{name,count:library.length,expires,proof}});
    if(expires<=Date.now()||proof!==d.proof)return fail(409,"Connection check expired or changed. Verify again.");
    const config=seal(row.id,{...c,retell:secret,voices:library,managedRetell:{name}});
    await db("client_connect",{...ctx,binding,config});
    return await roster(row.id);
  }catch(e){
    if(e instanceof Problem && e.status===409)return fail(409,"Record changed or already linked. Refresh and check the client.");
    if(e instanceof Problem && [401,403,404].includes(e.status))return json({},e.status);
    return fail(503,"Could not confirm the update. Refresh before retrying.");
  }
}

import type { NextRequest } from "next/server";
import { z } from "zod";
import { account, db, json, open, origin, mac, Problem, seal, session, type Account } from "@/lib/portal/server";
import { client, sync, voices } from "@/lib/portal/providers";
import { profileSchema, type Profile } from "@/lib/portal/profile";

const target={clientId:z.string().regex(/^[a-f0-9]{32}$/),revision:z.number().int().nonnegative()};
const draft=z.strictObject(profileSchema.shape).omit({plan:true,businessPhone:true}).pipe(profileSchema)
  .refine(p=>new Set(p.days).size===p.days.length);
const input=z.discriminatedUnion("op",[
  z.strictObject({...target,op:z.literal("load")}),
  z.strictObject({...target,op:z.literal("draft"),profile:draft}),
  z.strictObject({...target,op:z.literal("build"),confirmed:z.literal(true),
    proof:z.string().regex(/^[a-f0-9]{64}$/),expires:z.number().int()}),
]);
const fail=(status:number,error:string)=>json({error},status);
function editable(p?:Profile){
  if(!p)return null;
  const copy={...p};
  delete copy.businessPhone;
  delete copy.plan;
  return draft.parse(copy);
}

export async function POST(req:NextRequest){
  if(process.env.NEXT_PUBLIC_SARA_MANAGED_CLIENTS!=="yes"||process.env.NEXT_PUBLIC_SARA_AGENT_BUILDER!=="yes")
    return json({},404);
  if(req.headers.get("origin")!==origin||req.headers.get("content-type")?.split(";")[0].trim()!=="application/json")
    return json({},403);
  try{
    const s=session(req);
    const owner=await account({session:s});
    if(owner.owner!==true)return json({},403);
    const raw=await req.text();
    if(raw.length>16000)return json({},413);
    let body:unknown;
    try{body=JSON.parse(raw)}catch{return json({},400)}
    const parsed=input.safeParse(body);
    if(!parsed.success)return fail(400,"Check business details, hours and voice preferences.");
    const d=parsed.data;
    if(d.clientId===owner.id)return json({},403);
    const ctx={session:s,ownerId:owner.id,clientId:d.clientId,revision:d.revision};
    const row=await db("client_get",ctx);
    if(row.id!==d.clientId||row.revision!==d.revision||!row.binding||!row.config)return json({},409);
    const c:Account["c"]=open(row.id,row.config);
    if(!c.managedRetell||!c.retell)return fail(409,"Save the agency connection first.");
    const library=(c.voices||[]).filter(v=>!/^openai-/i.test(v.id)&&["male","female"].includes(v.gender))
      .map(v=>({id:v.id,name:v.name,gender:v.gender,accent:v.accent||""}));
    const enabled=process.env.SARA_RETELL_CHECKS==="yes"&&process.env.SARA_AGENT_BUILD_CLIENT===row.id;
    const blocked=c.pendingCreation||c.builderBusy?"Resolve the previous build before continuing.":
      c.phone?"A phone line is linked. Live updates are blocked.":
      (c.agent||c.llm)&&(!c.agent||!c.llm||c.builderLink?.agent!==c.agent||c.builderLink?.model!==c.llm)
      ?"Existing provider resources need separate review.":"";
    const stageCallbacks=!!c.agent&&!!c.llm&&!blocked&&process.env.SARA_STAGE_CALLBACK_TOOL==="yes"&&
      process.env.NEXT_PUBLIC_SARA_CALLBACKS==="yes"&&process.env.SARA_INBOUND_CALLBACK_TENANT===row.id&&
      process.env.SARA_INBOUND_CALLBACK_AGENT===c.agent;
    const receipt=(expires:number)=>mac(JSON.stringify(["owner-build",s,row.id,ctx.revision,row.binding,expires,c.builderDraft,stageCallbacks]));
    const view=()=>{
      const expires=Date.now()+300000;
      return json({revision:ctx.revision,profile:editable(c.builderDraft??c.profile),saved:!!c.builderDraft,
        library,calendar:!!c.refresh,existing:!!c.agent,blocked,enabled,stageCallbacks,
        approval:enabled&&!blocked&&c.builderDraft?{expires,proof:receipt(expires)}:null});
    };
    if(d.op==="load")return view();
    if(c.builderBusy||c.pendingCreation)return fail(409,blocked);
    async function checkpoint(){
      await db("client_builder",{...ctx,binding:row.binding,config:seal(row.id,c)});
      ctx.revision++;
    }
    if(d.op==="draft"){
      if(d.profile.voice&&!library.some(v=>v.id===d.profile.voice&&v.gender===d.profile.gender))
        return fail(400,"Choose a voice from this client’s library.");
      c.builderDraft=d.profile;
      await checkpoint();
      return view();
    }
    if(!enabled||blocked)return fail(403,blocked||"Provider builds are off.");
    if(c.callbackStaged&&!stageCallbacks)return fail(409,"Review the callback approval before updating this agent.");
    if(!c.builderDraft||Date.now()>=d.expires||receipt(d.expires)!==d.proof)
      return fail(409,"Reload the saved draft for a fresh review.");
    const p=draft.parse(c.builderDraft);
    if(p.booking&&!c.refresh)return fail(409,"Connect Calendar before enabling appointments.");
    if(!library.some(v=>v.id===p.voice&&v.gender===p.gender))return fail(409,"Select a compatible voice.");
    const api=client(c.retell);
    const identity=await api.identity.retrieve();
    if(!identity.org_id||mac("managed-org:"+identity.org_id)!==row.binding)return json({},403);
    if(c.agent){
      const agent=await api.agent.retrieve(c.agent);
      if(agent.agent_id!==c.agent||agent.response_engine.type!=="retell-llm"||
          agent.response_engine.llm_id!==c.llm)return fail(409,"The linked agent has changed.");
    }
    const fresh=await voices(c.retell);
    if(!fresh.some(v=>v.id===p.voice&&v.gender===p.gender))return fail(409,"Refresh the client voice library.");
    // Claim the exact reviewed revision before either create or update. An interrupted
    // provider write leaves this marker in place for manual reconciliation.
    c.builderBusy=true;
    await checkpoint();
    const working={...c,profile:{...c.profile,...p},voices:fresh};
    const targetAccount:Account={id:row.id,revision:ctx.revision,email:"",owner:false,clients:[],upcoming:0,c:working};
    await sync(targetAccount,async()=>{
      c.pendingCreation=working.pendingCreation;
      c.llm=working.llm;
      c.agent=working.agent;
      await checkpoint();
    },stageCallbacks);
    if(!working.agent||!working.llm)throw Error();
    Object.assign(c,working);
    c.builderLink={agent:working.agent,model:working.llm};
    c.callbackStaged=stageCallbacks;
    delete c.builderBusy;
    delete c.builderDraft;
    await checkpoint();
    return view();
  }catch(e){
    if(e instanceof Problem&&[401,403,404,409].includes(e.status))
      return fail(e.status,"Access or client data changed. Reload the workspace.");
    return fail(503,"Unable to confirm the operation. Check the client workspace before retrying.");
  }
}

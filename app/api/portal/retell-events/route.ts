import { verify } from "retell-sdk";
import { z } from "zod";
import { account, db, json, mac, seal } from "@/lib/portal/server";

const ended=z.object({
  call_id:z.string().regex(/^[A-Za-z0-9_-]{1,128}$/),
  agent_id:z.string().min(1),to_number:z.string().min(1),
  start_timestamp:z.number().int().positive(),
  duration_ms:z.number().int().min(0).max(86400000).nullish(),
  call_cost:z.object({combined_cost:z.number().min(0).max(1000000)}).nullish(),
  call_analysis:z.object({
    call_summary:z.string().nullish(),
    custom_analysis_data:z.object({enquiry:z.unknown().optional()}).nullish(),
  }).nullish(),
});

export async function POST(req:Request){
  if(process.env.NEXT_PUBLIC_SARA_CALL_SYNC!=="yes")return json({},404);
  const id=new URL(req.url).searchParams.get("client")??"";
  const allowed=process.env.SARA_RETELL_SYNC_CLIENTS?.split(",").map(x=>x.trim());
  if(!/^[a-f0-9]{32}$/.test(id)||!allowed?.includes(id))return json({},404);
  const sig=req.headers.get("x-retell-signature");
  if(!sig||sig.length>512)return json({},401);
  if(Number(req.headers.get("content-length"))>2000000)return json({},413);
  try{
    const raw=await req.text();
    if(raw.length>2000000)return json({},413);
    const a=await account({id});
    const c=a.c;
    if(a.id!==id||a.owner||!c.managedRetell||!c.agent||!c.retell||!c.phone||
      !(await verify(raw,c.retell,sig)))return json({},403);
    const {event,call}=JSON.parse(raw);
    if(!["call_ended","call_analyzed","transfer_ended"].includes(event)||
      call?.direction!=="inbound"||call.call_type!=="phone_call"||
      call.agent_id!==c.agent||call.to_number!==c.phone)return json({});
    const parsed=ended.safeParse(call);
    if(!parsed.success)return json({},400);
    const x=parsed.data;
    const ref=mac(id+":"+x.call_id);
    const h=mac("inbound-callback:"+id+":"+x.call_id);
    const callback=[h.slice(0,8),h.slice(8,12),"8"+h.slice(13,16),"a"+h.slice(17,20),h.slice(20,32)].join("-");
    const info=x.call_analysis;
    const summary=info?.call_summary?.trim().slice(0,800)||null;
    const enquiry=info?.custom_analysis_data?.enquiry===true;
    await db("call_event",{id,revision:a.revision,ref,callback,
      started:Math.floor(x.start_timestamp/1000),duration:x.duration_ms??null,
      rank:event==="transfer_ended"?3:event==="call_analyzed"?2:1,
      micros:x.call_cost?Math.round(x.call_cost.combined_cost*10000):null,
      details:event==="call_analyzed"&&(summary||enquiry)?seal("call:"+id+":"+ref,{summary,enquiry}):null});
    return json({});
  }catch{return json({},503)}
}

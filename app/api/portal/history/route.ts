import type { NextRequest } from "next/server";
import { account, db, failure, json, open, origin, session } from "@/lib/portal/server";
import { z } from "zod";

const result=z.object({calls:z.array(z.object({
  ref:z.string().regex(/^[a-f0-9]{64}$/),started:z.number(),duration:z.number().nullable(),
  details:z.string().nullable(),slot:z.number().nullable(),updated:z.number(),
  callback:z.enum(["Open","Done"]).nullable(),
}))});
const detail=z.object({summary:z.string().max(800).nullable(),enquiry:z.boolean()});

export async function POST(req:NextRequest){
  if(process.env.NEXT_PUBLIC_SARA_CALL_SYNC!=="yes")return json({},404);
  if(req.headers.get("origin")!==origin)return json({},403);
  try{
    const s=session(req);
    const a=await account({session:s});
    const input=z.strictObject({clientId:z.string().regex(/^[a-f0-9]{32}$/).optional()})
      .safeParse(await req.json().catch(()=>null));
    if(!input.success)return json({},400);
    if(input.data.clientId&&!a.owner)return json({},403);
    const tenant=input.data.clientId??a.id;
    const rows=result.parse(await db("call_history",{tenant,session:s}));
    return json({calls:rows.calls.map(({ref,details,...row})=>({
      ...row,key:ref,...(details?detail.parse(open("call:"+tenant+":"+ref,details)):{summary:null,enquiry:false})
    }))});
  }catch(error){return failure(error)}
}

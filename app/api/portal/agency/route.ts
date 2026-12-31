import type { NextRequest } from "next/server";
import { z } from "zod";
import { account, db, failure, json, open, origin, seal, session } from "@/lib/portal/server";
import { values, usage } from "@/lib/portal/agency";

const month=z.string().regex(/^20\d\d-(0[1-9]|1[0-2])$/);
const clientId=z.string().regex(/^[a-f0-9]{32}$/);
const revision=z.number().int().nonnegative();
const input=z.discriminatedUnion("op",[
  z.strictObject({op:z.literal("month"),month}),
  z.strictObject({op:z.literal("save"),month,clientId,revision,values}),
]);
const stored=z.object({entries:z.array(z.object({
  clientId,email:z.string().email(),enabled:z.boolean(),revision,usage:usage.optional(),received:revision.optional(),
  updated:z.number().int().nullable(),payload:z.string().nullable(),
}))});

export async function POST(req:NextRequest) {
  if(process.env.NEXT_PUBLIC_SARA_AGENCY_LEDGER!=="yes")return json({},404);
  if(req.headers.get("origin")!==origin ||
    req.headers.get("content-type")?.split(";")[0].trim()!=="application/json")return json({},403);
  try{
    const s=session(req);
    const a=await account({session:s});
    if(a.owner!==true)return json({},403);
    const raw=await req.text();
    if(raw.length>4096)return json({},413);
    let body:unknown;
    try{body=JSON.parse(raw)}catch{return json({},400)}
    const parsed=input.safeParse(body);
    if(!parsed.success)return json({},400);
    const d=parsed.data;
    const context={session:s,ownerId:a.id,month:d.month};
    const scope=(id:string)=>"agency:"+a.id+":"+d.month+":"+id;
    const result=d.op==="month" ? await db("agency_month",context) :
      await db("agency_save",{...context,clientId:d.clientId,revision:d.revision,
        payload:seal(scope(d.clientId),d.values)});
    const {entries}=stored.parse(result);
    return json({entries:entries.map(({payload,...row})=>({
      ...row,values:payload===null ? null : values.parse(open(scope(row.clientId),payload)),
    }))});
  }catch(error){return failure(error)}
}

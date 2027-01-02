import type { NextRequest } from "next/server";
import { account, db, failure, json, origin, session } from "@/lib/portal/server";
import { clientReport, command, ownerReport } from "@/lib/portal/subscriptions";

export async function POST(req:NextRequest){
  if(process.env.NEXT_PUBLIC_SARA_SUBSCRIPTIONS!=="yes")return json({},404);
  if(req.headers.get("origin")!==origin||req.headers.get("content-type")?.split(";")[0]!=="application/json")
    return json({},403);
  try{
    const s=session(req);
    const a=await account({session:s});
    const raw=await req.text();
    if(raw.length>2048)return json({},413);
    let body;
    try{body=JSON.parse(raw)}catch{return json({},400)}
    const parsed=command.safeParse(body);
    if(!parsed.success)return json({},400);
    const {op,...fields}=parsed.data;
    if(op==="save"&&a.owner!==true)return json({},403);
    const report=await db("subscription_"+op,{...fields,session:s,viewer:a.id});
    return json((a.owner===true?ownerReport:clientReport).parse(report));
  }catch(e){return failure(e)}
}

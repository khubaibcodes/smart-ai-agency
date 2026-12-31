import type {NextRequest} from "next/server";
import {z} from "zod";
import {account,db,failure,json,mac,origin,session} from "@/lib/portal/server";

const amount=z.number().int().min(0).max(99999999);
const period=z.string().regex(/^20\d\d-(0[1-9]|1[0-2])$/);
const invoice=z.string().regex(/^[a-f0-9]{32}$/);
const target=z.strictObject({invoice,revision:z.number().int().positive()});
const reference=z.string().trim().regex(/^[A-Za-z0-9_-]{6,64}$/);
const command=z.discriminatedUnion("op",[
  z.strictObject({op:z.literal("list"),month:period.optional()}),
  z.strictObject({op:z.literal("issue"),month:period}),
  target.extend({op:z.literal("submit"),reference}),
  target.extend({op:z.literal("confirm"),reference,amount}),
  target.extend({op:z.literal("reject")}),
]);
const date=z.number().int().nonnegative();
const entry=target.strip().extend({month:period,amount,plan:z.string(),minutes:z.number().int(),
  customer:z.string(),issued:date,due:date,paid:date.nullable(),
  state:z.enum(["Due","Overdue","Review","Paid","Retry"])});
const result=z.object({month:period,current:period,renewal:date,invoices:z.array(entry)});
const guard=z.object({reserve:amount.nullable(),held:amount,remaining:amount,blocked:z.boolean()});
const agency=result.extend({invoices:z.array(entry.extend({guard:guard.nullable()}))});

export async function POST(req:NextRequest){
  if(process.env.NEXT_PUBLIC_SARA_BILLING!=="yes")return json({},404);
  if(req.headers.get("origin")!==origin||req.headers.get("content-type")?.split(";")[0]!=="application/json")
    return json({},403);
  try{
    const s=session(req);
    const a=await account({session:s});
    const raw=await req.text();
    if(raw.length>1500)return json({},413);
    let body;
    try{body=JSON.parse(raw)}catch{return json({},400)}
    const parsed=command.safeParse(body);
    if(!parsed.success)return json({},400);
    const d=parsed.data;
    if(d.op!=="list"&&((d.op==="submit")===a.owner))return json({},403);
    const instructions=process.env.SARA_PAYMENT_INSTRUCTIONS?.trim();
    if(d.op==="submit"&&!instructions)return json({},409);
    const fields="invoice" in d?{
      invoice:d.invoice,revision:d.revision,
      ...("reference" in d?{digest:mac("payment:"+d.reference.toUpperCase())}:{}),
      ...(d.op==="confirm"?{amount:d.amount}:{}),
    }:{month:d.month};
    const data=await db("billing_"+d.op,{session:s,viewer:a.id,...fields});
    const report=(a.owner?agency:result).parse(data);
    return json({...report,instructions:a.owner?undefined:instructions});
  }catch(error){return failure(error)}
}

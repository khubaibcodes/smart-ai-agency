import { z } from "zod";

const amount = z.number().int().min(0).max(999999999);
export const values = z.strictObject({
  subscription:amount, setup:amount, retell:amount, twilio:amount, other:amount,
  budget:amount.nullable(),
});
export type Values = z.infer<typeof values>;
export const usage=z.object({calls:amount,ms:z.number().int().nonnegative(),cents:z.number().int().nonnegative(),missing:amount});
export type Entry = {
  received?:number;
  usage?:z.infer<typeof usage>;
  clientId:string; email:string; enabled:boolean; revision:number; updated:number|null; values:Values|null;
};

export function effective(row:Entry){
  if(!row.values)return null;
  return {...row.values,retell:Math.max(row.values.retell,row.usage?.cents??0)};
}

export function summarize(v:Values) {
  const revenue=v.subscription+v.setup;
  const spend=v.retell+v.twilio+v.other;
  const profit=revenue-spend;
  const margin=revenue ? 100*profit/revenue : null;
  const alert=v.budget===null ? null : spend>v.budget ? "Over budget"
    : spend===v.budget ? "At budget" : spend*5>=v.budget*4 ? "Near budget" : null;
  return { revenue,spend,profit,margin,alert };
}

export function totals(entries:Entry[]) {
  const sums:Values={subscription:0,setup:0,retell:0,twilio:0,other:0,budget:null};
  let recorded=0,alerts=0;
  for(const row of entries){
    const v=effective(row);
    if(!v)continue;
    recorded++;
    for(const key of ["subscription","setup","retell","twilio","other"] as const) sums[key]+=v[key];
    const stats=summarize(v);
    if(stats.alert || stats.profit<0) alerts++;
  }
  return {...sums,...summarize(sums),recorded,alerts};
}

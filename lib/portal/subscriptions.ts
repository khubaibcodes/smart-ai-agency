import { z } from "zod";

export const packages = [
  ["Starter", 149, 200, "For occasional missed calls"],
  ["Growth", 299, 500, "For a regular stream of enquiries"],
  ["Pro", 499, 1000, "For busier reception teams"],
] as const;

const revision=z.number().int().nonnegative();
const clientId=z.string().regex(/^[a-f0-9]{32}$/);
const terms=z.strictObject({
  plan:z.enum(["Starter","Growth","Pro"]),
  status:z.enum(["Active","Paused","Cancelled"]),
  fee:z.number().int().min(0).max(99999999),
  minutes:z.number().int().min(1).max(100000),
  budget:z.number().int().min(0).max(99999999),
});
export const command=z.discriminatedUnion("op",[
  z.strictObject({op:z.literal("list")}),
  terms.extend({op:z.literal("save"),clientId,revision,month:z.string().regex(/^20\d\d-(0[1-9]|1[0-2])$/)}),
]);
const record=terms.omit({budget:true}).strip().extend({
  revision,updated:revision,
});
const meter=z.object({ms:revision,calls:revision,incomplete:z.boolean()});
const row=z.object({plan:record.nullable(),usage:meter});
const ownerRow=row.extend({
  clientId,email:z.string(),label:z.string().nullable(),enabled:z.boolean(),
  plan:record.extend({budget:revision}).nullable(),
  usage:meter.extend({micros:revision,missing:revision}),
});
const period={month:z.string(),reset:z.number()};
export const ownerReport=z.object({...period,clients:z.array(ownerRow)});
export const clientReport=z.object({...period,clients:z.array(row).length(1)});
export type Report=z.infer<typeof ownerReport>;
export type Client=z.infer<typeof ownerRow>;
export type Summary=z.infer<typeof clientReport>;

export function warning(c:Client){
  const p=c.plan,u=c.usage;
  if(!p||!c.enabled||p.status!=="Active")return "";
  if(u.incomplete||u.missing)return "Usage incomplete";
  const cost=u.micros,limit=p.budget*10000;
  if(cost>=limit)return "Budget reached";
  if(u.ms>=p.minutes*60000)return "Minutes used up";
  if(cost*5>=limit*4||u.ms>=p.minutes*48000)return "Near limit";
  return "";
}

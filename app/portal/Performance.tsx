"use client";

import { useState } from "react";
import { BriefcaseBusiness, Clock3, PhoneCall, TrendingUp } from "lucide-react";
import styles from "./performance.module.css";

export type Job = {outcome:"won"|"lost"|"pending";version:number;currency:string|null;cents:number|null};
export type Group = {age:number;total:number;completed:number;elapsed:number;won:number;lost:number;currency:string|null;cents:number};
const money=(cents:number, currency:string)=>new Intl.NumberFormat("en-US",{
  style:"currency",currency,currencyDisplay:"code",
}).format(cents/100);

export function Performance({report}:{report:Group[]}) {
  const [days,setDays]=useState(30);
  const groups=report.filter(g=>g.age<days);
  const sum=(key:"total"|"completed"|"won"|"lost"|"elapsed")=>groups.reduce((s,g)=>s+g[key],0);
  const total=sum("total"), done=sum("completed"), won=sum("won"), lost=sum("lost");
  const seconds=done?Math.round(sum("elapsed")/done):0;
  const response=!done?"—":seconds<60?seconds+" sec":seconds<3600?Math.round(seconds/60)+" min":(seconds/3600).toFixed(1)+" hr";
  const revenue=new Map<string,number>();
  const bars=Array<number>(days).fill(0);
  for (const group of groups) {
    bars[days-1-group.age]+=group.total;
    if (group.currency) revenue.set(group.currency,(revenue.get(group.currency)??0)+group.cents);
  }
  const peak=Math.max(1,...bars);
  return <section className={styles.panel} aria-label="Business performance">
    <div className={styles.row}>
      <h2>Business performance</h2>
      <div className={styles.tabs}>{[7,30].map(n=><button type="button" key={n}
        aria-pressed={days===n} onClick={()=>setDays(n)}>{n} days</button>)}</div>
    </div>
    <div className={styles.hero}>
      <div>
        <span>Estimated revenue · won jobs</span>
        {revenue.size ? [...revenue].map(([code,value])=><strong key={code}>{money(value,code)}</strong>) :
          <strong>—</strong>}
        <span>{won?"Staff estimates · payment unverified":"Record a won job to see its value"}</span>
      </div>
      <div>
        <span>Enquiries per 24 hours</span>
        <div className={styles.bars} role="img" aria-label={"Oldest to newest enquiries per day: "+bars.join(", ")}>
          {bars.map((v,i)=><i key={i} title={v+" enquiries"} style={{height:v?Math.max(6,v/peak*100)+"%":3,opacity:v?1:.3}}/>)}
        </div>
        <div className={styles.row}><small>{days} days ago</small><small>Now</small></div>
      </div>
    </div>
    <div className={styles.grid}>
      <div><PhoneCall/>Enquiries<b>{total}</b>{total-done} open</div>
      <div><Clock3/>Avg. response<b>{response}</b>{done} called back</div>
      <div><BriefcaseBusiness/>Jobs won<b>{won}</b>{lost} lost</div>
      <div><TrendingUp/>Conversion<b>{total?(100*won/total).toFixed(1)+"%":"—"}</b>Won ÷ enquiries</div>
    </div>
    <p>{!total?"No callback requests in this period. ":""}Based on requests created in the last {days} days.
      Response measures time to marked completion. {done-won-lost} completed callbacks await an outcome.</p>
  </section>;
}

export function Outcome({job,busy,save,cancel}:{job:Job;busy:boolean;save:(job:Job)=>void;cancel:()=>void}) {
  const [status,setStatus]=useState(job.outcome);
  return <form className={styles.form} onSubmit={e=>{
    e.preventDefault();
    const data=new FormData(e.currentTarget);
    const won=status==="won";
    save({version:job.version,outcome:status,currency:won?String(data.get("currency")):null,
      cents:won?Math.round(Number(data.get("amount"))*100):null});
  }}>
    <label>Job outcome<select value={status} onChange={e=>setStatus(e.target.value as Job["outcome"])}>
      <option value="pending">Pending</option><option value="won">Won</option><option value="lost">Lost</option>
    </select></label>
    {status==="won" && <>
      <label>Currency<select name="currency" required defaultValue={job.currency??""}>
        <option value="" disabled>Select currency</option>
        {["USD","AUD","NZD","GBP","EUR","CAD","PKR","AED","INR","SGD"].map(c=><option key={c}>{c}</option>)}
      </select></label>
      <label>Estimated job value<input name="amount" required type="number" min="0" max="9999999.99" step="0.01"
        inputMode="decimal" defaultValue={job.cents===null?"":job.cents/100}/></label>
    </>}
    {status!=="won" && job.outcome==="won" && <p>Saving removes this estimate from revenue.</p>}
    <div className="sp-row"><button disabled={busy} className="sp-primary">Save outcome</button>
      <button type="button" disabled={busy} className="sp-link" onClick={cancel}>Cancel</button></div>
  </form>;
}

export function jobLabel(job:Job) {
  return job.outcome==="won" ? "Won · "+money(job.cents!,job.currency!) : job.outcome==="lost"?"Lost":"Pending";
}

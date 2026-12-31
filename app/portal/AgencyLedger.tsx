"use client";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowDownRight, ArrowUpRight, Bell, LockKeyhole, Wallet } from "lucide-react";
import { effective, summarize, totals, type Entry, type Values } from "@/lib/portal/agency";
import CallHistory from "./CallHistory";
const sync=process.env.NEXT_PUBLIC_SARA_CALL_SYNC==="yes";
import s from "./agency.module.css";

const usd=(n:number)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(n/100);
const pct=(n:number|null)=>n===null?"—":n.toFixed(1)+"%";
const fields=[
  ["subscription","Recurring revenue"],["setup","One-time setup fees"],
  ["retell","Retell cost"],["twilio","Twilio cost"],["other","Other direct costs"],
  ["budget","Spending budget (optional)"],
] as const;

async function request(body:object, signal?:AbortSignal):Promise<Entry[]>{
  const res=await fetch("/api/portal/agency",{method:"POST",cache:"no-store",redirect:"error",
    headers:{"Content-Type":"application/json"},body:JSON.stringify(body),signal});
  if(!res.ok)throw new Error(String(res.status));
  const data=await res.json();
  if(!Array.isArray(data.entries))throw new Error();
  return data.entries;
}

export default function AgencyLedger({initialSearch=""}:{initialSearch?:string}){
  const [month,setMonth]=useState(()=>{
    const now=new Date();
    if(sync)return now.toISOString().slice(0,7);
    return [now.getFullYear(),String(now.getMonth()+1).padStart(2,"0")].join("-");
  });
  const [entries,setEntries]=useState<Entry[]|null>(null);
  const [editing,setEditing]=useState("");
  const [saving,setSaving]=useState(false);
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");
  const [refresh,reload]=useState(0);
  const [filter,setFilter]=useState(false);
  const [search,setSearch]=useState(initialSearch);
  const [history,setHistory]=useState("");
  useEffect(()=>{
    if(editing)return;
    const abort=new AbortController();
    request({op:"month",month},abort.signal).then(rows=>{
      if(!abort.signal.aborted){setEntries(rows);setError("")}
    }).catch(()=>{if(!abort.signal.aborted){setEntries(null);setError("Private records unavailable. Check owner access and refresh.")}});
    const timer=sync?setInterval(()=>{if(!document.hidden)reload(n=>n+1)},60000):undefined;
    return ()=>{abort.abort();clearInterval(timer)};
  },[month,refresh,editing]);

  function change(value:string){
    if(!/^20\d\d-(0[1-9]|1[0-2])$/.test(value))return;
    setEntries(null);setMonth(value);setError("");setMessage("");setFilter(false);setSearch("");
    reload(n=>n+1);
  }

  async function save(e:FormEvent<HTMLFormElement>,row:Entry){
    e.preventDefault();
    if(saving)return;
    const form=new FormData(e.currentTarget);
    const values=Object.fromEntries(fields.map(([key])=>{
      const value=String(form.get(key));
      return [key,value===""?null:Math.round(Number(value)*100)];
    })) as Values;
    setSaving(true);setError("");setMessage("");
    try{
      const rows=await request({op:"save",month,clientId:row.clientId,revision:row.revision,values});
      setEntries(rows);setEditing("");setFilter(false);setMessage("Monthly record saved.");
    }catch(err){
      const code=err instanceof Error?err.message:"";
      if(["401","403","404"].includes(code)){setEntries(null);setEditing("")}
      setError(code==="409"?"Another edit was saved. Cancel and refresh before updating.":
        "Couldn’t confirm this save. Refresh to check the record.");
    }finally{setSaving(false)}
  }
  const scoped=(entries??[]).filter(row=>initialSearch&&search===initialSearch?row.email===initialSearch:
    row.email.toLowerCase().includes(search.toLowerCase()));
  const t=totals(scoped);
  const visible=scoped.filter(row=>{
    if(!filter)return true;
    if(!row.values)return false;
    const m=summarize(effective(row)!);
    return m.alert||m.profit<0;
  });
  return <section className={s.wrap} aria-label="Agency finances">
    <div className={s.row}>
      <span className={s.private}><LockKeyhole size={15}/> Owner only · USD</span>
      <div className={s.controls}><input aria-label="Reporting month" type="month" min="2000-01" max="2099-12"
        value={month} disabled={!!editing||saving} onChange={e=>change(e.target.value)}/>
        <button className="sp-soft" disabled={!!editing||saving} onClick={()=>month?change(month):reload(n=>n+1)}>Refresh</button>
      </div>
    </div>
    {!entries && !error && <p>Loading monthly records…</p>}
    {error&&!editing&&<p role="alert">{error}</p>}
    {entries && <>
      <div className={s.hero}>
        <div><span>{sync?"Estimated gross profit":"Gross profit"}</span><strong>{t.recorded?usd(t.profit):"—"}</strong>
          <span>{pct(t.margin)} margin · {t.recorded} of {scoped.length} clients recorded{search?" · Filtered":""}</span></div>
        <div className={s.breakdown}>
          <div><ArrowUpRight/>Total revenue<b>{usd(t.revenue)}</b></div>
          <div><ArrowDownRight/>Direct costs<b>{usd(t.spend)}</b></div>
        </div>
      </div>
      <div className={s.cards}>
        {fields.slice(0,4).map(([key,label])=><div key={key}>{label}<b>{usd(t[key]??0)}</b></div>)}
      </div>
      <p>Other direct costs {usd(t.other)}. Totals use saved entries only. Missing months are excluded. Setup fees count once in the month entered.</p>
      <div className={s.notice} data-hot={t.alerts>0}>
        <Bell size={19}/><div><b>{t.alerts? t.alerts+(t.alerts===1?" client needs review":" clients need review"):"Spending alerts"}</b>
        <p>Warnings start at 80% of each client’s budget or when costs exceed revenue. No automatic spending cap.</p></div>
        {!!t.alerts&&<button disabled={!!editing} className="sp-soft" onClick={()=>{setSearch("");setFilter(!filter)}}>{filter?"Show all":"Review"}</button>}
      </div>
      <div className={s.row}><h2>Client performance</h2>
        <input type="search" aria-label="Find client" placeholder="Search by email" value={search} disabled={!!editing} onChange={e=>setSearch(e.target.value)}/>
      </div>
      <p>{sync?"UTC months · Retell uses the higher of your manual total and synced inbound costs. Missing charges can overstate profit. Reconcile with invoices.":"Enter monthly totals from your invoices and provider statements. No automatic billing or provider sync."}</p>
      <div role="status">{message}</div>
      {!visible.length && <p>{entries.length?"No matching clients.":"No client workspaces yet. Client access manages your roster."}</p>}
      {visible.map(row=>{
        const v=effective(row);
        const u=row.usage;
        const m=v?summarize(v):null;
        return <article className={s.client} key={row.clientId}>
          <div className={s.row}><div><h3>{row.email}</h3>
            <small>{row.enabled?"Active":"Disabled"} · {row.updated?"Updated "+new Date(row.updated*1000).toLocaleDateString():"No entry this month"}</small>
          </div>
          {editing!==row.clientId&&<button className="sp-soft" disabled={!!editing}
            onClick={()=>{setError("");setMessage("");setEditing(row.clientId)}}>{v?"Edit record":"Add record"}</button>}</div>
          {row.received!==undefined&&<p>Paid invoice · {usd(row.received)}
            {row.values?.subscription!==row.received&&<strong className={s.warn}> · Reconcile recurring revenue</strong>}</p>}
          {sync&&u&&<div className={s.row}>
            <div><b>{u.calls} inbound · {(u.ms/60000).toFixed(1)} min · {usd(u.cents)} reported</b>
              {!!u.missing&&<p className={s.warn}>{u.missing} awaiting cost</p>}
              {!v&&<p>Excluded until you add a monthly record.</p>}</div>
            {row.enabled&&<button className="sp-soft" onClick={()=>setHistory(history===row.clientId?"":row.clientId)}>
              {history===row.clientId?"Hide calls":"Recent calls"}</button>}
          </div>}
          {history===row.clientId&&row.enabled&&<CallHistory clientId={row.clientId}/>}
          {v&&m&&<>
            <div className={s.metrics}>
              <div>Revenue<b>{usd(m.revenue)}</b></div><div>Costs<b>{usd(m.spend)}</b></div>
              <div>Gross profit<b data-loss={m.profit<0}>{usd(m.profit)}</b></div><div>Margin<b>{pct(m.margin)}</b></div>
            </div>
            <p>Retell {usd(v.retell)} · Twilio {usd(v.twilio)} · Other {usd(v.other)}</p>
            {v.budget!==null&&<div>
              <div className={s.row}><small>Spend {usd(m.spend)} of {usd(v.budget)}</small>
                <b className={s.warn}>{m.alert}</b></div>
              <div className={s.track}><div data-hot={!!m.alert}
                style={{width:Math.min(100,v.budget?100*m.spend/v.budget:m.spend?100:0)+"%"}}/></div>
            </div>}
            {m.profit<0&&<strong className={s.warn}>Loss of {usd(-m.profit)}</strong>}
          </>}
          {editing===row.clientId&&<form onSubmit={e=>save(e,row)} autoComplete="off">
            <div className={s.form}>
              {fields.map(([key,label])=><label key={key}>{label} · USD
                <input type="number" step="0.01" min="0" max="9999999.99" inputMode="decimal" name={key}
                  defaultValue={row.values?.[key]!=null?row.values[key]/100:key==="subscription"&&row.received!==undefined?row.received/100:""} required={key!=="budget"} disabled={saving}
                  placeholder={key==="budget"?"No budget":"0.00"}/></label>)}
            </div>
            <p><Wallet size={15}/> Enter 0 where no charge applies. Saving only updates your records.</p>
            {error&&<p role="alert">{error}</p>}
            <div className={s.controls}><button className="sp-primary" disabled={saving}>{saving?"Saving…":"Save month"}</button>
              <button type="button" className="sp-soft" disabled={saving} onClick={()=>{setEditing("");setError("")}}>Cancel</button></div>
          </form>}
        </article>
      })}
    </>}
  </section>;
}

"use client";
import {useEffect,useState,type FormEvent} from "react";
import {Layers,RefreshCw,ShieldCheck} from "lucide-react";
import {packages,warning,type Client,type Summary,type Report} from "@/lib/portal/subscriptions";
import s from "./subscriptions.module.css";

const usd=(cents:number)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(cents/100);
const mins=(ms:number)=>Number((ms/60000).toFixed(2)).toLocaleString("en-US");
async function request(data:object,signal?:AbortSignal){
  const res=await fetch("/api/portal/subscriptions",{method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify(data),cache:"no-store",redirect:"error",signal});
  if(!res.ok)throw Error(String(res.status));
  return res.json();
}
function Meter({label,value,max,text}:{label:string;value:number;max:number;text:string}){
  const pct=max?100*value/max:100;
  return <div className={s.meter}><div><span>{label}</span><b>{text}</b></div>
    <div className={s.bar} data-level={pct>=100?"stop":pct>=80?"warn":"ok"}>
      <div style={{width:Math.min(100,pct)+"%"}}/>
    </div></div>
}
function Minutes({row}:{row:Summary["clients"][number]}){
  if(!row.plan)return <p>No subscription assigned. Choosing a preference below only requests a quote.</p>;
  const {plan:p,usage:u}=row;
  const left=p.minutes*60000-u.ms;
  return <>
    <Meter label="Inbound minutes" value={u.ms} max={p.minutes*60000} text={mins(u.ms)+" / "+p.minutes}/>
    <small>{u.calls} calls · {u.incomplete?"Duration data incomplete":mins(Math.abs(left))+(left<0?" min over":" min left")}</small>
  </>;
}

function Editor({row,month,close,saved}:{row:Client;month:string;close:()=>void;saved:(r:Report)=>void}){
  const [draft,set]=useState(()=>({plan:row.plan?.plan??"Starter",status:row.plan?.status??"Active",
    fee:String((row.plan?.fee??14900)/100),minutes:String(row.plan?.minutes??200),
    budget:row.plan?String(row.plan.budget/100):""}));
  const [busy,lock]=useState(false);
  const [error,fail]=useState("");
  async function save(e:FormEvent){
    e.preventDefault();
    if(busy)return;
    lock(true);fail("");
    try{
      saved(await request({op:"save",clientId:row.clientId,revision:row.plan?.revision??0,month,
        plan:draft.plan,status:draft.status,fee:Math.round(Number(draft.fee)*100),
        minutes:Number(draft.minutes),budget:Math.round(Number(draft.budget)*100)}));
    }catch(e){
      fail(e instanceof Error&&e.message==="409"?"Record or period changed. Cancel and refresh.":"Save unconfirmed. Refresh to verify before trying again.");
      lock(false);
    }
  }
  return <form className={s.editor} onSubmit={save}>
    <fieldset disabled={busy}><legend>Choose a starting package</legend>
      <div className={s.options}>{packages.map(([plan,price,minutes])=>
        <button type="button" key={plan} aria-pressed={draft.plan===plan}
          onClick={()=>set({...draft,plan,fee:String(price),minutes:String(minutes)})}>
          <b>{plan}</b><span>${price}</span><small>{minutes} min</small>
        </button>)}</div>
      <div className={s.inputs}>
        <label>Status<select value={draft.status} onChange={e=>set({...draft,status:e.target.value as typeof draft.status})}>
          {["Active","Paused","Cancelled"].map(t=><option key={t}>{t}</option>)}</select></label>
        {([["fee","Monthly fee · USD"],["minutes","Included minutes"],["budget","Retell budget · USD"]] as const).map(([k,label])=>
          <label key={k}>{label}<input required type="number" name={k} min={k==="minutes"?1:0}
            step={k==="minutes"?1:0.01} max={k==="minutes"?100000:999999.99} inputMode={k==="minutes"?"numeric":"decimal"}
            value={draft[k]} onChange={e=>set({...draft,[k]:e.target.value})}/></label>)}
      </div>
      <p>Changes apply immediately. Monthly usage stays. A zero budget blocks new Studio voice tests.</p>
      {error&&<p role="alert">{error}</p>}
      <div className={s.row}><button className="sp-primary" type="submit">{busy?"Saving…":"Save subscription"}</button>
        <button type="button" className="sp-soft" onClick={close}>Cancel</button></div>
    </fieldset>
  </form>
}

export default function Subscriptions({owner,initialSearch=""}:{owner:boolean;initialSearch?:string}){
  const [report,set]=useState<Report|Summary|null>(null);
  const [editing,edit]=useState("");
  const [message,say]=useState("");
  const [error,fail]=useState(false);
  const [tick,reload]=useState(0);
  const [search,find]=useState(initialSearch);
  const [alerts,filter]=useState(false);
  useEffect(()=>{
    if(editing)return;
    const abort=new AbortController();
    request({op:"list"},abort.signal).then(data=>{
      if(!abort.signal.aborted){set(data);fail(false)}
    }).catch(()=>{if(!abort.signal.aborted){set(null);fail(true)}});
    const interval=setInterval(()=>{if(!document.hidden)reload(n=>n+1)},60000);
    return ()=>{clearInterval(interval);abort.abort()};
  },[tick,editing]);
  const clients=owner?(report as Report|null)?.clients??[]:[];
  const scoped=clients.filter(c=>initialSearch&&search===initialSearch?c.email===initialSearch:
    [c.label,c.email].some(t=>t?.toLowerCase().includes(search.toLowerCase())));
  const active=scoped.filter(c=>c.enabled&&c.plan?.status==="Active");
  const alertsCount=active.filter(warning).length;
  const own=report?.clients[0];
  const visible=scoped.filter(c=>!alerts||warning(c));
  return <section className={s.wrap} aria-label="Subscription management">
    <div className={s.row}><h2><Layers size={22}/> {owner?"Subscriptions":"Your subscription"}</h2>
      <button className="sp-soft" disabled={!!editing} onClick={()=>{say("");reload(n=>n+1)}}><RefreshCw size={16}/> Refresh</button></div>
    {!report?(error?<p role="alert">Subscriptions unavailable. Check access and refresh.</p>:<p>Loading packages…</p>):<>
      <div className={s.hero}>
        <span>{owner?"ACTIVE MONTHLY FEES · USD":own?.plan?.status??"NO ACTIVE PACKAGE"}</span>
        <strong>{owner?usd(active.reduce((a,c)=>a+c.plan!.fee,0)):own?.plan?own.plan.plan+" · "+usd(own.plan.fee)+"/mo":"Choose a package"}</strong>
        {owner&&<div>{active.length} active · {alertsCount} for review · {scoped.length} {scoped.length===1?"client":"clients"}{search?" · Filtered":""}</div>}
        <small>Usage resets {new Date(report.reset*1000).toLocaleDateString("en-US",{month:"short",day:"numeric",timeZone:"UTC"})} UTC</small>
      </div>
      {!owner&&own&&<div className={s.card}><Minutes row={own}/><p>Only your agency can change your subscription. No automatic charges.</p></div>}
      {owner&&<>
        <div className={s.note}><ShieldCheck size={21}/><p>Studio tests require an active plan within limits. Reported inbound spend can lag. Phone calls can exceed budgets. No automatic billing.</p></div>
        <div className={s.row}><input type="search" aria-label="Find subscription" placeholder="Find a client" disabled={!!editing} value={search} onChange={e=>find(e.target.value)}/>
          <button className="sp-soft" aria-pressed={alerts} disabled={!!editing} onClick={()=>filter(!alerts)}>{alerts?"Show all":"Review limits"} ({alerts?clients.length:alertsCount})</button></div>
        {message&&<div role="status">{message}</div>}
        {!visible.length&&<p>{clients.length?"No matching subscriptions.":"Add a business in Clients first."}</p>}
        {visible.map(row=>{
          const p=row.plan,u=row.usage;
          return <article key={row.clientId} className={s.card}>
            <div className={s.row}><div><h3>{row.label||row.email}</h3>{row.label&&<small>{row.email}</small>}</div>
              <span className={s.badge} data-on={row.enabled&&p?.status==="Active"}>{!row.enabled?"Disabled":p?.status??"Unassigned"}</span></div>
            {editing===row.clientId?<Editor row={row} month={report.month} close={()=>edit("")}
              saved={r=>{set(r);edit("");filter(false);say("Subscription saved for "+(row.label||row.email)+".")}}/>:<>
              {p&&<>
                <b>{p.plan} · {usd(p.fee)} / month</b>
                <Minutes row={row}/>
                <Meter label="Retell spend" value={u.micros} max={p.budget*10000} text={usd(u.micros/10000)+" / "+usd(p.budget)}/>
                {warning(row)&&<strong className={s.warn}>{warning(row)}{u.missing?" · "+u.missing+" costs pending":""}</strong>}
              </>}
              <button className="sp-soft" disabled={!!editing||!row.enabled} onClick={()=>{say("");edit(row.clientId)}}>{p?"Manage plan":"Assign plan"}</button>
            </>}
          </article>
        })}
      </>}
    </>}
  </section>
}

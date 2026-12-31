"use client";
import {useEffect,useState,type FormEvent} from "react";
import {ArrowLeft,FileText,Printer,RefreshCw,ShieldCheck} from "lucide-react";
import s from "./billing.module.css";

type Invoice={invoice:string;revision:number;month:string;plan:string;customer:string;minutes:number;
  state:"Paid"|"Due"|"Overdue"|"Review"|"Retry";issued:number;due:number;paid:number|null;amount:number;
  guard?:{reserve:number|null;held:number;remaining:number;blocked:boolean}|null};
type Report={month:string;current:string;renewal:number;instructions?:string;invoices:Invoice[]};
const money=(n:number)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(n/100);
const date=(t:number)=>new Date(t*1000).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric",timeZone:"UTC"});
const code=(i:Invoice)=>"SA-"+i.month.replace("-","")+"-"+i.invoice.slice(0,12).toUpperCase();
async function request(body:object,signal?:AbortSignal):Promise<Report>{
  const res=await fetch("/api/portal/billing",{method:"POST",headers:{"Content-Type":"application/json"},
    cache:"no-store",redirect:"error",signal,body:JSON.stringify(body)});
  if(!res.ok)throw Error(String(res.status));
  return res.json();
}
export default function Billing({owner,initialSearch=""}:{owner:boolean;initialSearch?:string}){
  const [data,set]=useState<Report|null>(null);
  const [month,period]=useState("");
  const [focus,select]=useState("");
  const [message,say]=useState("");
  const [error,fail]=useState("");
  const [busy,lock]=useState(false);
  const [search,find]=useState(initialSearch);
  const [tick,reload]=useState(0);
  useEffect(()=>{
    const abort=new AbortController();
    request({op:"list",month:month||undefined},abort.signal).then(r=>{
      if(!abort.signal.aborted)set(r);
    }).catch(()=>{if(!abort.signal.aborted)fail("Billing unavailable. Check access and refresh.")});
    return ()=>abort.abort();
  },[month,tick]);
  function refresh(next:string){
    set(null);period(next);select("");say("");fail("");find("");reload(x=>x+1);
  }
  const current=data?.invoices.find(i=>i.invoice===focus);
  async function change(op:string,e?:FormEvent<HTMLFormElement>){
    e?.preventDefault();
    if(!data||busy)return;
    const fields=e?new FormData(e.currentTarget):null;
    const payload=current?{invoice:current.invoice,revision:current.revision,
      reference:fields?.get("reference"),amount:op==="confirm"?Math.round(Number(fields?.get("amount"))*100):undefined
    }:{month:data.month};
    say("");fail("");lock(true);
    try{
      set(await request({op,...payload}));
      say(op==="confirm"?"Receipt recorded.":op==="submit"?"Reference sent for verification.":op==="reject"?"Reference returned for correction.":"Current invoices checked.");
    }catch(err){
      fail(err instanceof Error&&err.message==="409"?"Check the reference, amount and invoice status. Refresh before retrying.":"Update unconfirmed. Refresh before retrying.");
      if(err instanceof Error&&["401","403"].includes(err.message))set(null);
    }finally{lock(false)}
  }
  const rows=data?.invoices??[];
  const visible=rows.filter(i=>initialSearch&&search===initialSearch?i.customer===initialSearch:
    [i.customer,code(i),i.state].some(v=>v.toLowerCase().includes(search.toLowerCase())));
  const total=(paid:boolean)=>money(visible.reduce((a,i)=>a+((i.state==="Paid")===paid?i.amount:0),0));
  const g=current?.guard;
  return <section className={s.wrap} aria-label="Billing and invoices">
    <div className={s.row}>
      {current?<button className="sp-soft" disabled={busy} onClick={()=>{select("");say("");fail("")}}><ArrowLeft size={16}/> Invoices</button>:<h2>{owner?"Collections":"Your invoices"}</h2>}
      <div className={s.row}>
        {data&&!current&&<input aria-label="Invoice month" type="month" min="2000-01" max={data.current} value={data.month}
          disabled={busy} onChange={e=>{if(/^20\d\d-\d\d$/.test(e.target.value))refresh(e.target.value)}}/>}
        <button className="sp-soft" disabled={busy} onClick={()=>refresh(month)}><RefreshCw size={16}/> Refresh</button>
      </div>
    </div>
    {message&&<p role="status">{message}</p>}
    {error&&<p role="alert">{error}</p>}
    {!data&&!error&&<p>Loading invoices…</p>}
    {data&&!current&&<>
      <div className={s.hero}><div><small>{owner?"COLLECTED":"PAID"} · USD</small><strong>{total(true)}</strong></div>
        <div><small>OUTSTANDING</small><b>{total(false)}</b></div>
        <span>{visible.length} {visible.length===1?"invoice":"invoices"} · {visible.filter(i=>i.state==="Review").length} awaiting review{search?" · Filtered":""}</span>
      </div>
      <p>Active plans renew by invoice on {date(data.renewal)} UTC. No automatic debit.</p>
      {owner&&<div className={s.row}>
        <input type="search" aria-label="Find invoice" placeholder="Client, invoice or status" value={search} onChange={e=>find(e.target.value)}/>
        {search?<button className="sp-soft" disabled={busy} onClick={()=>find("")}>Clear filter</button>:
          data.current===data.month&&<button className="sp-soft" disabled={busy} onClick={()=>change("issue")}>Issue all missing invoices</button>}
      </div>}
      {!visible.length&&<p>No matching invoices this month.</p>}
      {visible.map(i=><button type="button" key={i.invoice} className={s.item} disabled={busy} onClick={()=>{select(i.invoice);say("");fail("")}}>
        <FileText size={21}/><div><b>{owner?i.customer:i.plan+" plan"}</b><small>{code(i)}</small>
          <small>{i.paid?"Paid "+date(i.paid):"Due "+date(i.due)}</small></div>
        <div><b>{money(i.amount)}</b><span className={s.tag} data-paid={!!i.paid}>{i.state}</span></div>
      </button>)}
    </>}
    {data&&current&&<>
      <article className={s.paper}>
        <div className={s.row}><h2>Smart AI Solutions</h2><span className={s.tag} data-paid={!!current.paid}>{current.state}</span></div>
        <b>{current.paid?"Payment receipt":"Invoice"} · {code(current)}</b>
        <p>Billed to {current.customer}</p>
        <p>Issued {date(current.issued)} · {current.paid?"Paid "+date(current.paid):"Due "+date(current.due)} UTC</p>
        <div className={s.line}>{current.plan} · {current.month} · {current.minutes} included minutes</div>
        <div className={s.row}><b>Total · USD</b><h2>{money(current.amount)}</h2></div>
        <div className={s.row}>Balance due<b>{money(current.paid?0:current.amount)}</b></div>
      </article>
      <button className="sp-soft" onClick={()=>window.print()}><Printer size={17}/> Print or save PDF</button>
      {g&&<div className={s.guard}><b><ShieldCheck size={17}/> {g.blocked?"Voice tests blocked":"Budget check passed"}</b>
        <p>{money(g.remaining)} left · {money(g.held)} reserved</p>
        <p>{g.reserve===null?"Test reserve unset.":money(g.reserve)+" reserved per approved test."} Other approvals still apply. Direct phone calls can exceed this budget.</p></div>}
      {!owner&&!current.paid&&current.state==="Review"&&<p>Verification pending. Please do not pay twice.</p>}
      {!current.paid&&((owner&&current.state==="Review")||(!owner&&current.state!=="Review"))&&
        (owner||data.instructions?<form className={s.form} key={current.revision} onSubmit={e=>change(owner?"confirm":"submit",e)}>
          <h3>{owner?"Verify incoming payment":"Pay by transfer"}</h3>
          {owner?<p>Check your own statement for cleared USD funds and this invoice number. Enter the transaction ID independently.</p>:
            <><p>{data.instructions}</p><p>Include {code(current)} with your transfer. Submit only the transaction ID. Never enter card or account details.</p></>}
          <label>Transaction ID<input required name="reference" autoComplete="off" pattern={"[A-Za-z0-9_\\-]{6,64}"} maxLength={64}/>
            <small>6–64 letters, digits, hyphens or underscores</small></label>
          {owner&&<label>Received · USD<input required name="amount" type="number" min="0.01" step="0.01" inputMode="decimal"/></label>}
          <button className="sp-primary" disabled={busy}>{owner?"Confirm cleared payment":"Submit reference"}</button>
          {owner&&<button className="sp-soft" type="button" disabled={busy} onClick={()=>change("reject")}>Request correction</button>}
        </form>:<p>Transfer instructions unavailable. Contact your agency before paying.</p>)}
    </>}
  </section>
}

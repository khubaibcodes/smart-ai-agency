"use client";
import {useEffect,useState} from "react";
import {PhoneIncoming,RefreshCw} from "lucide-react";
import s from "./history.module.css";

type Call={key:string;started:number;duration:number|null;summary:string|null;enquiry:boolean;
  callback:"Open"|"Done"|null;slot:number|null;updated:number};
const time=(n:number)=>new Date(n*1000).toLocaleString(undefined,{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});
const filters=["All calls","Enquiries","Appointments"];
function matches(c:Call,i:number){return i===0||!!(i===1?c.callback||c.enquiry:c.slot)}

export default function CallHistory({clientId}:{clientId?:string}){
  const [calls,setCalls]=useState<Call[]|null>(null);
  const [filter,select]=useState(0);
  const [tick,refresh]=useState(0);
  const [error,setError]=useState(false);
  useEffect(()=>{
    const abort=new AbortController();
    fetch("/api/portal/history",{method:"POST",headers:{"Content-Type":"application/json"},
      cache:"no-store",redirect:"error",body:JSON.stringify({clientId}),signal:abort.signal})
      .then(async res=>{
        if(!res.ok)throw Error();
        const data=await res.json();
        if(!abort.signal.aborted){setCalls(data.calls);setError(false)}
      }).catch(()=>{if(!abort.signal.aborted){setCalls(null);setError(true)}});
    const timer=setInterval(()=>{if(!document.hidden)refresh(x=>x+1)},30000);
    return ()=>{abort.abort();clearInterval(timer)};
  },[clientId,tick]);
  const visible=calls?.filter(c=>matches(c,filter));
  return <section className={s.panel} aria-label="Inbound call history">
    <div className={s.banner}>
      <div><span>INBOUND · LAST 30 DAYS</span><h2>Call activity</h2>
        {calls?.length?<small>Last received {time(Math.max(...calls.map(c=>c.updated)))}</small>:null}</div>
      <button aria-label="Refresh history" onClick={()=>refresh(x=>x+1)}><RefreshCw size={18}/></button>
    </div>
    {error?<p role="alert">History unavailable. Check access and refresh.</p>:!calls?<p>Loading calls…</p>:<>
      <div className={s.filters}>{filters.map((name,i)=><button key={name} aria-pressed={filter===i} onClick={()=>select(i)}>
        <strong>{calls.filter(c=>matches(c,i)).length}</strong>{name}</button>)}</div>
      <small>Latest 100 inbound calls · Local times. AI summaries may contain mistakes. Only confirmed Studio bookings count.</small>
      {!visible?.length&&<p>{calls.length?"No matching calls.":"No calls received here yet. Check the connection if you expected activity."}</p>}
      {visible?.map(c=><article key={c.key} className={s.item}>
        <div><PhoneIncoming size={17}/><b>{time(c.started)}</b>
          <small>{c.duration===null?"Duration pending":Math.ceil(c.duration/1000)+" sec"}</small></div>
        <p>{c.summary||"No summary supplied."}</p>
        {c.callback?<span>Callback · {c.callback}</span>:c.enquiry?<span>AI flagged enquiry</span>:null}
        {c.slot&&<span>Booked · {time(c.slot)}</span>}
      </article>)}
    </>}
  </section>
}

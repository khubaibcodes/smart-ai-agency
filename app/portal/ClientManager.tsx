"use client";
import { useEffect, useRef, useState } from "react";
import { Building2, CheckCircle2, LockKeyhole, Plus, Search, ShieldCheck } from "lucide-react";
import s from "./clients.module.css";
import ReceptionistBuilder from "./ReceptionistBuilder";

const budgetGuidance={
  package:"An active package is required.",
  billing:"Check the plan, invoice and any unpaid balance.",
  reserve:"The test reserve is missing or invalid. Check the server configuration.",
  rollover:"The UTC month is ending. Refresh after the new month starts.",
  unreconciled:"A call cost, duration or test hold is missing. Reconcile usage first.",
  minutes:"Less than one test minute remains after usage and reservations.",
  cost:"The next test reserve exceeds the remaining monthly budget.",
  review:"Check the budget and billing records before testing.",
};
type Workspace={id:string;email:string;label:string|null;enabled:boolean;revision:number;checked:number|null};
type Detail={business:string;organization:string;profile:boolean;agent:boolean;connected:boolean;managed:boolean;
  booking:boolean;syncAllowed:boolean;callbackStaged:boolean;
  review?:{month:string;plan:string|null;status:string|null;invoice:string|null;matched:boolean;older:number;calls:number;budget:boolean;blocker?:keyof typeof budgetGuidance|null};
  voices:number;synced:boolean;phone:boolean;calendar:boolean;pending:boolean};
type Preview={name:string;count:number;proof:string;expires:number};
type Result={clients?:Workspace[];checks?:boolean;selected?:string;detail?:Detail;preview?:Preview};

async function post(body:object,signal?:AbortSignal):Promise<Result>{
  const response=await fetch("/api/portal/clients",{method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify(body),signal,cache:"no-store",redirect:"error"});
  if([401,403,404].includes(response.status))throw Error("access");
  const data=await response.json();
  if(!response.ok)throw Error(data.error||"Could not confirm the update. Refresh and try again.");
  return data;
}

function PilotReview({d,name,jump}:{d:Detail;name:string;jump:(page:number)=>void}){
  const r=d.review;
  if(!r)return <p>Combined review unavailable. Check subscription, billing and call sync configuration.</p>;
  const next=!d.managed||!d.connected?"Verify this business’s Retell connection.":
    d.pending?"Reconcile the pending agent before retrying.":
    !d.synced?"Review and sync the receptionist in the builder.":
    d.booking&&!d.calendar?"Connect the client calendar before accepting appointments.":
    r.status!=="Active"?"Agree the monthly terms and assign an active package.":
    !r.invoice?"Check the current invoice in Billing.":!r.matched?"Reconcile the plan with the issued invoice.":
    r.older?"Review previous unpaid invoices.":r.invoice!=="Paid"?"Verify payment in Billing.":
    !d.callbackStaged?(d.phone?"Verify the callback tool on the linked agent before launch.":"Review the callback tool before linking a phone."):
    !d.phone&&!r.budget?"Resolve the browser test block before linking a phone.":
    !d.phone?"Verify the voice in a separately approved browser test before linking a phone.":
    !d.syncAllowed?"Check the client’s inbound sync allowlist.":!r.calls?"Verify inbound event delivery.":
    "Check a complete call, callback and calendar result before launch.";
  return <section className={s.review} aria-label="Client launch review">
    <small>LAUNCH REVIEW · {r.month} UTC</small>
    <b>{name}</b>
    <h3>{next}</h3>
    <div className={s.steps}>
      <button type="button" onClick={()=>jump(3)}>Package<b>{r.plan?r.plan+" · "+r.status:"Unassigned"}</b></button>
      <button type="button" onClick={()=>jump(9)}>Invoice<b>{r.invoice||"Not issued"}{r.older?" · "+r.older+" older unpaid":""}</b></button>
      <div>Browser test budget<b>{r.budget?"Within limits":"Blocked"}</b></div>
      <div>Inbound calls<b>{r.calls} recorded</b></div>
      <div>Callback tool<b>{d.callbackStaged?"Staged":"Unverified"}</b></div>
    </div>
    {!r.budget&&<div className={s.blocker} role="status"><b>Browser test blocked</b>
      <span>{budgetGuidance[r.blocker??"review"]}</span></div>}
    <p>This estimate covers a one-minute browser test only. It cannot stop inbound calls or cap provider charges.</p>
    <p>Saved records only. Voice quality, phone routing and payment clearance need separate verification.</p>
    {process.env.NEXT_PUBLIC_SARA_AGENCY_LEDGER==="yes"&&<button type="button" className="sp-soft" onClick={()=>jump(8)}>Check profitability</button>}
  </section>
}

export default function ClientManager({navigate}:{navigate:(page:number,email:string)=>void}){
  const [clients,setClients]=useState<Workspace[]>([]);
  const [selected,select]=useState("");
  const [detail,show]=useState<Detail>();
  const [preview,review]=useState<Preview>();
  const [checks,allow]=useState(false);
  const [query,search]=useState("");
  const [busy,wait]=useState(true);
  const [error,warn]=useState("");
  const [message,notify]=useState("");
  const [mode,change]=useState<"list"|"create"|"detail">("list");
  const [confirm,setConfirm]=useState(false);
  const keyField=useRef<HTMLInputElement>(null);
  const [building,setBuilding]=useState(false);
  const row=clients.find(c=>c.id===selected);
  const filtered=clients.filter(c=>(c.email+" "+(c.label||"")).toLowerCase().includes(query.toLowerCase().trim()));
  const active=clients.filter(c=>c.enabled);
  const target=row?{clientId:row.id,revision:row.revision}:{};

  useEffect(()=>{
    const controller=new AbortController();
    post({op:"list"},controller.signal).then(data=>{
      if(controller.signal.aborted)return;
      setClients(data.clients||[]);allow(!!data.checks);wait(false);
    }).catch(()=>{if(!controller.signal.aborted){warn("Client records unavailable. Check owner access and refresh.");wait(false)}});
    return ()=>controller.abort();
  },[]);

  function reset(){
    if(keyField.current)keyField.current.value="";
    review(undefined);setConfirm(false);warn("");notify("");show(undefined);
  }
  async function run(body:{op:string;[key:string]:unknown},notice=""){
    if(busy)return;
    wait(true);warn("");notify("");
    try{
      const data=await post(body);
      if(data.preview){review(data.preview);return}
      reset();
      if(data.clients){
        setClients(data.clients);allow(!!data.checks);search("");
      }
      const id=data.selected||String(body.clientId||"");
      select(id);
      if(!id){change("list");return}
      change("detail");
      notify(notice);
      if(data.detail)show(data.detail);
      else{
        const next=data.clients?.find(c=>c.id===id);
        if(next?.enabled)show((await post({op:"detail",clientId:id,revision:next.revision})).detail);
      }
    }catch(e){
      if(keyField.current)keyField.current.value="";
      review(undefined);
      if(e instanceof Error && e.message==="access"){
        reset();setClients([]);select("");change("list");allow(false);
        warn("Access unavailable. Reload the portal and check your owner session.");
      }else warn(e instanceof Error && !e.name.includes("Type")?e.message:"Connection interrupted. Refresh before retrying.");
    }finally{wait(false)}
  }

  if(building && row) return <ReceptionistBuilder client={row} close={()=>{
    setBuilding(false);reset();select("");change("list");void run({op:"list"});
  }}/>;
  return <section className={s.root} aria-label="Client management">
    <div className={s.hero}>
      <div><small><LockKeyhole size={14}/> PRIVATE AGENCY</small>
        <h2>Client workspaces</h2>
        <p>{active.length} active · {active.filter(c=>c.checked).length} agency connections · {clients.length-active.length} suspended</p></div>
      <button type="button" disabled={busy} onClick={()=>{reset();select("");change("create")}}><Plus size={18}/>Add client</button>
    </div>
    <div className={s.row}>
      {mode!=="list" && <button type="button" className="sp-link" disabled={busy} onClick={()=>{reset();select("");change("list")}}>← All clients</button>}
      <button type="button" className="sp-soft" disabled={busy} onClick={()=>run({op:"list"})}>Refresh list</button>
      <span role="status">{busy?"Loading…":message}</span>
    </div>
    {error&&<p className={s.error} role="alert">{error}</p>}
    {mode==="create" && <form className={s.card} onSubmit={e=>{
      e.preventDefault();const form=new FormData(e.currentTarget);
      void run({op:"create",email:form.get("email"),label:form.get("label")},"Client added. No email sent.");
    }}>
      <h2>New client</h2>
      <label>Business name<input required name="label" maxLength={100}/></label>
      <label>Client sign-in email<input type="email" required name="email" maxLength={254}/></label>
      <p>Grants portal access to this address. Share the sign-in link yourself. No calls or emails are triggered.</p>
      <button className="sp-primary" disabled={busy}>Create workspace</button>
    </form>}
    {mode==="list" && <>
      <label className={s.search}><Search size={19}/><input type="search" aria-label="Find a client" value={query}
        onChange={e=>search(e.target.value)} placeholder="Search by business or email"/></label>
      {!busy&&!filtered.length&&!error&&<p>{clients.length?"No clients match this search.":"Add your first client to get started."}</p>}
      {filtered.map(c=><button className={s.item} type="button" key={c.id} disabled={busy}
        onClick={()=>{reset();select(c.id);change("detail");if(c.enabled)void run({op:"detail",clientId:c.id,revision:c.revision})}}>
        <Building2/><span><b>{c.label||c.email}</b>{c.label&&<small>{c.email}</small>}</span>
        <span className={s.pill} data-ok={c.enabled&&!!c.checked}>{!c.enabled?"Suspended":c.checked?"Agency managed":"View setup"}</span>
        <strong aria-hidden="true">›</strong>
      </button>)}
    </>}
    {mode==="detail"&&row&&<div className={s.columns} key={row.id}>
      {detail&&!busy&&!preview&&!confirm&&process.env.NEXT_PUBLIC_SARA_BILLING==="yes"&&
        <PilotReview d={detail} name={row.label||row.email} jump={page=>navigate(page,row.email)}/>}
      <section className={s.card}>
        <h2>{row.label||row.email}</h2><p>{row.email}</p>
        {process.env.NEXT_PUBLIC_SARA_AGENT_BUILDER==="yes" && detail && (
          detail.managed ? <button type="button" className="sp-primary" disabled={busy||!!preview||confirm}
            onClick={()=>{reset();setBuilding(true)}}>Receptionist builder</button> :
          <p>Verify and save an agency connection to unlock the receptionist builder.</p>
        )}
        <form key={row.revision} onSubmit={e=>{e.preventDefault();void run({op:"name",...target,label:new FormData(e.currentTarget).get("label")},"Name updated.")}}>
          <label>Agency display name<input name="label" maxLength={100} required defaultValue={row.label||""}/></label>
          <button disabled={busy} className="sp-link">Save name</button>
        </form>
        {detail&&<div className={s.facts}>
          <p>Business profile <b>{detail.business||"Missing"}</b></p>
          <p>Agent <b>{detail.pending?"Needs review":!detail.agent?"Not linked":detail.synced?"Synced":"Check sync"}</b></p>
          <p>Calendar <b>{detail.calendar?"Linked":"Not linked"}</b></p>
          <p>Phone <b>{detail.phone?"Linked":"Not linked"}</b></p>
        </div>}
        <p>Suspension blocks portal access, booking tools and new Studio invoices. Existing invoices remain due. Phone routing and provider charges may continue.</p>
        {confirm?<div className={s.row}><button className="sp-soft" type="button" disabled={busy} onClick={()=>run({op:"access",...target,enabled:!row.enabled},"Access updated.")}>
          {row.enabled?"Confirm suspension":"Confirm restore"}</button><button type="button" className="sp-link" onClick={()=>setConfirm(false)}>Cancel</button></div>:
          <button className="sp-soft" type="button" disabled={busy} onClick={()=>setConfirm(true)}>{row.enabled?"Suspend access":"Restore access"}</button>}
      </section>
      <section className={s.card}>
        <h2><ShieldCheck size={22}/> Retell connection</h2>
        {!row.enabled?<p>Restore access to manage this connection.</p>:detail&&<>
          <div className={s.info}><b>{detail.organization|| (detail.connected?"Client-managed connection":"No key saved")}</b>
            <p>{detail.voices} compatible voices · {row.checked?"Checked "+new Date(row.checked*1000).toLocaleDateString():"No agency check yet"}</p>
          </div>
          <p>Use a separate Retell workspace for {row.label||row.email}. Check its identity and voice library before saving. This does not test calls or billing.</p>
          {!checks||detail.pending?<p>{detail.pending?"Resolve the pending agent setup first.":"Retell checks are disabled."}</p>:
            <form autoComplete="off" onSubmit={e=>{
              e.preventDefault();
              const key=keyField.current?.value.trim()||undefined;
              if(preview)void run({op:"connect",...target,key,proof:preview.proof,expires:preview.expires,confirmed:true},"Connection saved.");
              else void run({op:"check",...target,key});
            }}>
              <label>{detail.connected?"Replacement key (blank to recheck)":"Dedicated API key"}
                <input ref={keyField} type="password" autoComplete="new-password" required={!detail.connected}
                  minLength={10} maxLength={300} readOnly={busy||!!preview} placeholder="Private key"/>
              </label>
              {preview&&<div className={s.info}><b><CheckCircle2 size={17}/> {preview.name}</b>
                <p>{preview.count} voices available. Confirm this organization belongs to {row.email}. Saving puts the connection under agency control.</p>
                <label className={s.check}><input required type="checkbox"/> I verified this client and workspace.</label></div>}
              <div className={s.row}><button className="sp-primary" disabled={busy}>{preview?"Save connection":"Verify connection"}</button>
                {preview&&<button type="button" className="sp-link" disabled={busy} onClick={()=>{review(undefined);if(keyField.current)keyField.current.value=""}}>Discard</button>}</div>
            </form>}
        </>}
      </section>
    </div>}
  </section>;
}

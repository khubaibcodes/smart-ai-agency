"use client";
import { useEffect, useState } from "react";
import { AudioLines, CalendarDays, Check, ChevronLeft, ShieldCheck } from "lucide-react";
import { empty,profileSchema,type Profile,type Voice } from "@/lib/portal/profile";
import s from "./builder.module.css";

type Client={id:string;label:string|null;email:string;revision:number};
type View={revision:number;profile:Profile|null;library:Omit<Voice,"url">[];calendar:boolean;
  enabled:boolean;existing:boolean;saved:boolean;blocked:string;stageCallbacks?:boolean;approval:{expires:number;proof:string}|null};
const steps=["Business","Voice","Schedule","Review"];
const days=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const hour=(n:number)=>String(n).padStart(2,"0")+":00";
async function request(body:object,signal?:AbortSignal):Promise<View>{
  const res=await fetch("/api/portal/clients/builder",{method:"POST",headers:{"Content-Type":"application/json"},
    signal,body:JSON.stringify(body),cache:"no-store",redirect:"error"});
  if([401,403,404].includes(res.status))throw Error("access");
  const data=await res.json();
  if(!res.ok)throw Error(data.error||"Client data changed. Return to Clients and reopen.");
  return data;
}

export default function ReceptionistBuilder({client,close}:{client:Client;close:()=>void}){
  const [view,setView]=useState<View>();
  const [p,edit]=useState<Profile>({...empty,business:client.label||""});
  const [step,go]=useState(0);
  const [changed,dirty]=useState(false);
  const [busy,wait]=useState(false);
  const [error,warn]=useState("");
  const [message,notice]=useState("");
  const [approved,approve]=useState(false);
  useEffect(()=>{
    const abort=new AbortController();
    request({op:"load",clientId:client.id,revision:client.revision},abort.signal).then(data=>{
      if(abort.signal.aborted)return;
      setView(data);if(data.profile)edit(data.profile);
    }).catch(()=>{if(!abort.signal.aborted)warn("Workspace unavailable. Refresh Clients to check your access.")});
    return ()=>abort.abort();
  },[client.id,client.revision]);

  function change(data:Partial<Profile>){
    edit({...p,...data});dirty(true);approve(false);warn("");notice("");
  }
  function navigate(n:number){go(n);approve(false);warn("");notice("")}
  async function save(build=false){
    if(!view||busy)return;
    if(!profileSchema.safeParse(p).success){
      warn("Enter a business name, industry and services. Check the receptionist name, time zone, working days and opening hours.");return;
    }
    wait(true);warn("");notice("");approve(false);
    try{
      const data=await request({clientId:client.id,revision:view.revision,...(build?
        {op:"build",...view.approval,confirmed:true}:{op:"draft",profile:p})});
      setView(data);if(data.profile)edit(data.profile);dirty(false);
      notice(build?"Agent saved. No phone line was activated.":"Draft saved privately. No provider changes.");
    }catch(e){
      if(e instanceof Error&&e.message==="access"){setView(undefined);warn("Access unavailable. Reopen the workspace.")}
      else warn(e instanceof Error && e.name==="Error"?e.message:"Could not confirm the operation. Reload before retrying.");
    }finally{wait(false)}
  }
  const voice=view?.library.find(v=>v.id===p.voice&&v.gender===p.gender);
  const greeting="Hi, I'm "+p.agent+", the AI receptionist at "+p.business+". "+(p.greeting||"How can I help?");
  const reason=view?.blocked||(!voice?"Select a voice from this client’s library.":
    p.booking&&!view?.calendar?"Connect Google Calendar before enabling booking.":
    !view?.enabled?"Provider builds are disabled. You can still save drafts.":
    changed||!view.saved?"Save changes before building.":"");
  return <section className={s.root} aria-label="Receptionist builder">
    <div className={s.top}>
      <button type="button" className="sp-link" disabled={busy} onClick={()=>{
        if(!changed||window.confirm("Discard unsaved edits and return to Clients?"))close();
      }}><ChevronLeft size={17}/> Clients</button>
      <span>{client.email}</span>
    </div>
    {!view&&<p role="status">{error||"Loading receptionist…"}</p>}
    {view&&<fieldset disabled={busy} className={s.shell}>
      <div className={s.hero}>
        <div className={s.orb}><AudioLines size={38}/></div>
        <div><small>RECEPTIONIST BUILDER</small><h2>{client.label||client.email}</h2>
        <p>{changed?"Unsaved changes":view.saved?"Draft saved":view.existing?"Agent linked":"New receptionist"} · {view.library.length} voices</p></div>
      </div>
      <div className={s.steps}>{steps.map((title,i)=><button type="button" key={title}
        aria-current={step===i?"step":undefined} onClick={()=>navigate(i)}><span>{i+1}</span>{title}</button>)}</div>
      <div className={s.layout}>
        <section className={s.card}>
          {step===0&&<>
            <h2>Business knowledge</h2>
            <label>Business name<input maxLength={110} value={p.business} onChange={e=>change({business:e.target.value})}/></label>
            <label>Industry<input maxLength={100} placeholder="Residential plumbing" value={p.industry} onChange={e=>change({industry:e.target.value})}/></label>
            <label>Services and coverage<textarea rows={3} maxLength={2000} placeholder="What jobs do you take and where?" value={p.services} onChange={e=>change({services:e.target.value})}/></label>
            <label>Instructions and limits<textarea rows={4} maxLength={1500} placeholder="What should Sara ask? When should she refer to staff?" value={p.instructions} onChange={e=>change({instructions:e.target.value})}/></label>
            <p>Use public business information only. Keep passwords and caller details out.</p>
          </>}
          {step===1&&<>
            <h2>Voice and personality</h2>
            <label>Receptionist name<input maxLength={40} value={p.agent} onChange={e=>change({agent:e.target.value})}/></label>
            <div className={s.pair}>
              <label>Voice type<select value={p.gender} onChange={e=>change({gender:e.target.value as Profile["gender"],voice:"",accent:"Any"})}>
                <option value="female">Female</option><option value="male">Male</option></select></label>
              <label>Style<select value={p.style} onChange={e=>change({style:e.target.value as Profile["style"]})}>
                {["Friendly","Professional","Relaxed"].map(v=><option key={v}>{v}</option>)}</select></label>
            </div>
            <label>Voice and accent<select value={voice?.id||""} onChange={e=>change({voice:e.target.value,accent:"Any"})}>
              <option value="">Select a voice</option>
              {view.library.filter(v=>v.gender===p.gender).map(v=><option key={v.id} value={v.id}>{v.name} · {v.accent||"Accent unspecified"}</option>)}
            </select></label>
            <label>Speaking speed · {p.speed.toFixed(2)}×<input type="range" min="0.8" max="1.2" step="0.01" value={p.speed} onChange={e=>change({speed:Number(e.target.value)})}/></label>
            <label>Opening question<textarea rows={3} maxLength={350} value={p.greeting} placeholder="How can I help?" onChange={e=>change({greeting:e.target.value})}/></label>
          </>}
          {step===2&&<>
            <h2>Business hours</h2>
            <label>Time zone<input list="studio-zones" value={p.zone} onChange={e=>change({zone:e.target.value})}/></label>
            <datalist id="studio-zones">{Intl.supportedValuesOf("timeZone").map(v=><option key={v} value={v}/>)}</datalist>
            <div className={s.days}>{days.map((day,n)=><button type="button" key={day} aria-pressed={p.days.includes(n)}
              onClick={()=>change({days:p.days.includes(n)?p.days.filter(d=>d!==n):[...p.days,n].sort()})}>{day}</button>)}</div>
            <div className={s.pair}>{(["start","end"] as const).map(k=><label key={k}>{k==="start"?"Opens":"Closes"}
              <select value={p[k]} onChange={e=>change({[k]:Number(e.target.value)})}>
                {Array.from({length:24},(_,i)=>k==="start"?i:i+1).map(n=><option key={n} value={n}>{hour(n)}</option>)}
              </select></label>)}</div>
            <label className={s.toggle}><input type="checkbox" checked={p.booking} onChange={e=>change({booking:e.target.checked})}/> Offer appointments</label>
            {p.booking&&<label>Appointment length<select value={p.duration} onChange={e=>change({duration:Number(e.target.value) as Profile["duration"]})}>
              <option value={30}>30 minutes</option><option value={60}>60 minutes</option></select></label>}
            <p>Hours inform the receptionist. Phone routing stays unchanged.</p>
          </>}
          {step===3&&<>
            <h2>Review receptionist</h2>
            <b>{p.business} · {p.industry}</b><p>{p.services}</p>
            <b>Instructions</b><p>{p.instructions||"No additional instructions"}</p>
            <b>{p.days.map(d=>days[d]).join(" · ")}</b><p>{p.zone} · {hour(p.start)} – {hour(p.end)}</p>
            <p>{p.booking?p.duration+" minute appointments":"No appointment booking"}</p>
            {reason?<p className={s.hint}>{reason}</p>:
              <label className={s.toggle}><input type="checkbox" checked={approved} onChange={e=>approve(e.target.checked)}/> I approve this Retell {view.existing?"update":"creation"} for {client.email}{view.stageCallbacks?", including the routine callback tool":""}.</label>}
            <button type="button" className="sp-primary" disabled={!!reason||!approved||!view.approval} onClick={()=>save(true)}>
              {view.existing?"Update agent":"Create agent"}</button>
          </>}
          {error&&<p role="alert" className={s.hint}>{error}</p>}
          {message&&<p role="status"><Check size={16}/> {message}</p>}
          <div className={s.actions}>
            <button type="button" className="sp-soft" onClick={()=>save()}>Save draft</button>
            {step<3&&<button type="button" className="sp-primary" onClick={()=>navigate(step+1)}>Next</button>}
          </div>
        </section>
        <section className={s.card}>
          <small>GREETING PREVIEW</small><p className={s.quote}>{greeting}</p>
          <b>{voice?.name||"Choose a voice"} · {p.style}</b>
          <p>{voice?.accent||"Accent unspecified"} · {p.speed.toFixed(2)}× speed</p>
          <p><CalendarDays size={16}/> Calendar {view.calendar?"linked":"not linked"}</p>
          <p><ShieldCheck size={16}/> Text preview only. No call or booking.</p>
          {view.blocked&&<p className={s.hint}>{view.blocked}</p>}
        </section>
      </div>
    </fieldset>}
  </section>;
}

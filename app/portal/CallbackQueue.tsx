"use client";

import { useEffect, useEffectEvent, useRef, useState, type FormEvent } from "react";
import { Bell, PhoneIncoming } from "lucide-react";
import { Performance, Outcome, jobLabel, type Group, type Job } from "./Performance";

const labels = {
  queued:"queued", retry:"retry scheduled", sending:"sending",
  sent:"accepted by mail provider", failed:"failed after retries", review:"delivery uncertain",
};
type Delivery = keyof typeof labels;

type Item = {
  requestId: string;
  created: number;
  done: number | null;
  overdue?: boolean;
  job?: Job | null;
  mail?: {new:Delivery; reminder:Delivery} | null;
  note: { name: string; phone: string; issue: string; area: string; window: string };
};
const stamp = (seconds: number) => new Date(seconds * 1000).toLocaleString(undefined, {
  dateStyle: "medium", timeStyle: "short",
});
const fields = [
  ["name", "Caller name", 70],
  ["phone", "Phone with country code (+…)", 32],
  ["area", "Suburb or service area", 90],
  ["window", "Preferred callback time and time zone", 100],
  ["issue", "What does the caller need?", 240],
] as const;

export default function CallbackQueue({viewer}: {viewer: string}) {
  const [rows, setRows] = useState<Item[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState("");
  const [confirm, setConfirm] = useState("");
  const draftId = useRef("");
  const locked = useRef(false);
  const [stale,setStale] = useState(false);
  const [expired,setExpired] = useState(false);
  const [report,setReport] = useState<Group[]|null>(null);
  const [editing,setEditing] = useState("");
  const [page,setPage] = useState(0);
  const [jobMessage,setJobMessage] = useState("");
  const pending = (rows || []).filter(row => row.done === null);
  const overdue = pending.filter(row=>row.overdue).length;
  const attention = pending.filter(row=>row.mail &&
    [row.mail.new,row.mail.reminder].some(s=>s==="review" || s==="failed")).length;
  const done = (rows || []).filter(row => row.done !== null).slice(0,20);

  async function send(action: {op: "list";page?:number} | {op:"job";requestId:string;job:Job} | {op: "done"; requestId: string} |
    {op: "add"; requestId: string; note: Record<string, FormDataEntryValue>}, silent=false) {
    if (locked.current || expired) return;
    locked.current = true;
    setBusy(true);
    const target=action.op==="list"?action.page??page:action.op==="job"?page:0;
    if (!silent) {
      setMessage("");
    }
    try {
      const res = await fetch("/api/portal/callbacks", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({...action,viewer,...(target?{page:target}:{})}), cache:"no-store", redirect:"error",
      });
      if (res.status === 401 || res.status === 403) {
        setRows(null);
        setReport(null);
        setExpired(true);
        setAdding(false);
        setMessage("Your session changed. Reload Sara Studio before continuing.");
        return;
      }
      if (action.op==="job" && !res.ok) {
        setJobMessage(res.status===409?"This record changed. Cancel and refresh before editing again.":"Couldn’t verify the save. Cancel and refresh to check.");
        return;
      }
      if (res.status === 400) {
        setMessage("Check all fields. Start the phone number with + and its country code.");
        return;
      }
      const data = await res.json();
      if (!res.ok || !Array.isArray(data.items)) throw Error();
      setStale(false);
      setReport(data.report??null);
      setPage(target);
      setRows(data.items);
      if(action.op==="job"){
        setEditing("");
        setJobMessage("Outcome saved.");
      }
      if (!silent) setConfirm("");
      if (action.op === "add" || data.items.some((item:Item) => item.requestId === draftId.current)) {
        setAdding(false);
        draftId.current = "";
        setMessage("Saved to callbacks. No customer was contacted.");
      } else if (action.op === "done") setMessage("Marked as called back.");
    } catch {
      if(action.op==="job") setJobMessage("Couldn’t confirm the update. Cancel and refresh.");
      setStale(true);
      if (silent) return;
      setMessage(action.op === "list" ? "Couldn’t load callbacks. Try again." :
        "Couldn’t confirm the update. Refresh callbacks before trying again.");
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  const poll = useEffectEvent(() => {
    if (!document.hidden && !adding && !confirm && !editing && !expired) void send({op:"list"},true);
  });
  useEffect(()=>{
    const check = () => poll();
    const initial = window.setTimeout(check,0);
    const timer = window.setInterval(check,30000);
    document.addEventListener("visibilitychange",check);
    return ()=>{
      window.clearTimeout(initial);
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange",check);
    };
  },[]);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void send({op:"add",requestId:draftId.current,note:Object.fromEntries(new FormData(e.currentTarget))});
  }

  return <section className="sp-card sp-stack" aria-label="Callbacks">
    {report && <Performance report={report}/>}
    <div className="sp-row">
      <h2>Callbacks{rows && ` · ${pending.length} open`}</h2>
      <button type="button" className="sp-soft" disabled={busy || expired || !!editing} onClick={() => send({op:"list"})}>
        {busy ? "Working…" : rows ? "Refresh callbacks" : "View callbacks"}
      </button>
    </div>
    <p>Checks every 30 seconds while visible and idle. Staff make the return calls.</p>
    <div aria-live="polite" aria-atomic="true">
      {stale && !expired && <p role="alert">Refresh failed. This list may be out of date.</p>}
      {pending.length>0 && <div className="sp-callback-alert" data-urgent={!!(attention || overdue)}>
        <Bell size={18} aria-hidden="true"/>
        <div><strong>{pending.length} open · {overdue} overdue for review</strong>
          {attention>0 && <p>Check email delivery for {attention} {attention===1?"request":"requests"}.</p>}
          <p>Review within 2 hours. Respect the caller’s preferred time.</p>
        </div>
      </div>}
    </div>
    <div role="status">{message}</div>
    {rows && <>
      <p>Only add requested callbacks. Leave out sensitive details. Notes expire after 30 days.</p>
      {!adding && (pending.length >= 50 ? <p>Finish an open callback before adding another.</p> :
        <button type="button" className="sp-primary" disabled={busy || !!editing} onClick={() => {
          draftId.current = crypto.randomUUID();
          setMessage(""); setAdding(true);
        }}><PhoneIncoming size={17}/> Add callback</button>)}
      {adding && <form onSubmit={submit} className="sp-grid" autoComplete="off">
        {fields.map(([name,label,limit]) => <label key={name}>{label}
          <input required name={name} maxLength={limit} type={name==="phone"?"tel":"text"} readOnly={busy}/>
        </label>)}
        <div className="sp-row">
          <button type="submit" disabled={busy} className="sp-primary">Save callback</button>
          <button type="button" disabled={busy} className="sp-link" onClick={()=>{
            draftId.current="";setAdding(false);setMessage("");
          }}>Cancel</button>
        </div>
      </form>}
      {!pending.length && !adding && <p>No open callbacks.</p>}
      {pending.map(({requestId:id,created,note,overdue,mail}) => <article key={id} style={{overflowWrap:"anywhere"}}>
        <small>#{id.slice(0,8).toUpperCase()} · Added {stamp(created)}</small>
        {overdue && <p><strong>Overdue for review</strong></p>}
        <p>{mail ? "Owner email · "+(overdue && ["queued","retry"].includes(mail.new) ? "superseded by reminder" : labels[mail.new]) : "Owner email off"}</p>
        {mail && overdue && <p>Reminder · {labels[mail.reminder]}</p>}
        <h3>{note.name} · {note.area}</h3>
        <p>{note.issue}</p>
        <p>Requested time · {note.window}</p>
        <div className="sp-row">
          <strong dir="ltr">{note.phone}</strong>
          {confirm===id ? <>
            <button type="button" disabled={busy} className="sp-soft" onClick={()=>send({op:"done",requestId:id})}>Confirm callback completed</button>
            <button type="button" disabled={busy} className="sp-link" onClick={()=>setConfirm("")}>Cancel</button>
          </> : <button type="button" className="sp-soft" disabled={busy || !!editing} onClick={()=>setConfirm(id)}>Mark as called back</button>}
        </div>
      </article>)}
      {(done.length>0 || page>0) && <div className="sp-stack" style={{overflowWrap:"anywhere"}}>
        <h3>Recently completed</h3>
        {report && <div className="sp-row">
          <button type="button" className="sp-link" disabled={!page||busy||!!editing} onClick={()=>send({op:"list",page:page-1})}>Newer</button>
          Page {page+1}
          <button type="button" className="sp-link" disabled={busy||!!editing||(page+1)*20>=report.reduce((n,g)=>n+g.completed,0)} onClick={()=>send({op:"list",page:page+1})}>Older</button>
        </div>}
        <div role="status">{jobMessage}</div>
        {done.map(({requestId:id,note,done,job})=><article key={id}>
          <strong>{note.name} · {note.area}</strong>
          <p>{note.issue} · {stamp(done!)}</p>
          {job && (editing===id ? <Outcome job={job} busy={busy}
            cancel={()=>{setEditing("");setJobMessage("")}} save={value=>send({op:"job",requestId:id,job:value})}/> :
            <div className="sp-row"><b>{jobLabel(job)}</b>
              <button type="button" className="sp-soft" disabled={busy||!!editing||adding||!!confirm}
                onClick={()=>{setJobMessage("");setEditing(id)}}>Edit outcome</button>
            </div>)}
        </article>)}
      </div>}
    </>}
  </section>;
}

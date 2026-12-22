"use client";
import { useRef, useState } from "react";

type Booking = { ref: string; slot: number; end: number; canManage: boolean; change: { action: "cancel" | "reschedule"; state: string; slot: number | null } | null };
type Preview = { message: string; smsAvailable: boolean; enabled: boolean };
export default function BookingManager({ revision, zone, numbers }: { revision: number; zone: string; numbers: string[] }) {
  const [rows, setRows] = useState<Booking[] | null>(null);
  const [open, setOpen] = useState<Booking | null>(null);
  const [slots, setSlots] = useState<{ slot: number; time: string }[]>([]);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const date = (s: number) => new Date(s * 1000).toLocaleString("en-NZ", { timeZone: zone, dateStyle: "medium", timeStyle: "short" });
  const request = async (op: string, data: object = {}) => {
    const r = await fetch("/api/portal", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, op, revision }) });
    const result = await r.json();
    if (!r.ok) throw Error(result.error || "Unable to complete the request.");
    return result;
  };
  const run = async (f: () => Promise<void>) => {
    if (lock.current) return;
    lock.current = true; setBusy(true); setStatus("");
    try { await f(); } catch (e) { setStatus(e instanceof Error ? e.message : "Please retry."); } finally { lock.current = false; setBusy(false); }
  };
  const refresh = async () => { setRows((await request("booking_list")).bookings); setOpen(null); setPreview(null); setSlots([]); };
  const change = (row: Booking, action: "cancel" | "reschedule", slot?: number) => run(async () => {
    const result = await request("manage_booking", { ref: row.ref, action, slot, confirmed: true });
    setStatus(result.message); await refresh();
  });
  return <section className="sp-card sp-stack">
    <h2>Manage appointments</h2>
    <p>Staff only. Changes update the original calendar event. Existing invitees may receive calendar updates.</p>
    <button className="sp-primary" disabled={busy} onClick={() => run(refresh)}>Refresh appointments</button>
    <p role="status">{busy ? "Working…" : status}</p>
    {rows?.length === 0 && <p>No upcoming confirmed appointments.</p>}
    {rows?.map(row => <div key={row.ref} className="sp-stack">
      <div className="sp-row"><p>{date(row.slot)} · {Math.round((row.end-row.slot)/60)} min</p><button className="sp-soft" disabled={busy || !row.canManage} onClick={() => { setOpen(row); setPreview(null); setSlots([]); }}>Manage</button></div>
      {!row.canManage && <p>Reconnect the original calendar or review directly in Google Calendar.</p>}
      {open?.ref === row.ref && (row.change ? <><p>Pending {row.change.action}. {row.change.slot ? "Target: " + date(row.change.slot) : ""}</p><button disabled={busy} className="sp-primary" onClick={() => change(row, row.change!.action, row.change!.slot ?? undefined)}>Recheck this change</button></> :
        <div className="sp-stack">
          <form className="sp-stack" onSubmit={e => { e.preventDefault(); if (window.confirm("Cancel this appointment and notify any calendar invitees?")) change(row, "cancel"); }}>
            <button disabled={busy} className="sp-soft">Cancel appointment</button>
          </form>
          <button disabled={busy} className="sp-soft" onClick={() => run(async () => { setSlots((await request("availability")).slots); })}>Find new times</button>
          {slots.length > 0 && <form className="sp-stack" onSubmit={e => { e.preventDefault(); const data = new FormData(e.currentTarget); if (window.confirm("Move this appointment to the selected time and notify existing invitees?")) change(row, "reschedule", Number(data.get("slot"))); }}>
            <label>New time<select name="slot" required>{slots.map(s => <option key={s.slot} value={s.slot}>{s.time}</option>)}</select></label><button className="sp-primary" disabled={busy}>Reschedule appointment</button>
          </form>}
          <button className="sp-soft" disabled={busy} onClick={() => run(async () => setPreview(await request("notification_preview", { ref: row.ref })))}>Preview confirmation</button>
          {preview && <div className="sp-stack">
            <p>{preview.message}</p>
            {!preview.enabled && <p>Provider delivery is disabled. Review or copy this message for staff follow-up.</p>}
            {preview.enabled && <><form className="sp-stack" onSubmit={e => { e.preventDefault(); const data = new FormData(e.currentTarget); run(async () => { const result = await request("notify", { ref: row.ref, channel:"email", email:data.get("email"), consent:true, acceptCharges:true }); setStatus(result.message); setPreview(null); }); }}>
              <label>Customer email<input required type="email" name="email" /></label>
              <label className="sp-check"><input type="checkbox" required />Customer requested this email invitation; I verified the address and accept any provider charges.</label>
              <button className="sp-primary" disabled={busy}>Send calendar invitation</button>
            </form>
            {preview.smsAvailable && numbers.length > 0 && <form className="sp-stack" onSubmit={e => { e.preventDefault(); const data = Object.fromEntries(new FormData(e.currentTarget)); e.currentTarget.reset(); run(async () => { const result = await request("notify", { ...data, ref:row.ref, channel:"sms", consent:true, acceptCharges:true }); setStatus(result.message); setPreview(null); }); }}>
              <label>Verified sender<select name="number">{numbers.map(n => <option key={n}>{n}</option>)}</select></label>
              <label>Twilio Account SID<input required name="sid" autoComplete="off" /></label>
              <label>Twilio auth token (not stored)<input required name="token" type="password" autoComplete="off" /></label>
              <label className="sp-check"><input type="checkbox" required />Customer consented to SMS at the booked callback number; I accept provider charges.</label>
              <button className="sp-primary" disabled={busy}>Send SMS confirmation</button>
            </form>}</>}
          </div>}
        </div>)}
    </div>)}
  </section>;
}

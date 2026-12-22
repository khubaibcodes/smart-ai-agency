"use client";
import { useState } from "react";
type Usage = { connected: boolean; complete: boolean; calls: number; phone: number; web: number; ended: number; failed: number; durationMs: number; missingDuration: number; costCents: number; missingCost: number; booking: { upcoming: number; cancelled: number; rescheduled: number; accepted: number } };
export default function UsagePanel({ revision }: { revision: number }) {
  const [data, setData] = useState<Usage | null>(null), [days, setDays] = useState(7), [rate, setRate] = useState(""), [status, setStatus] = useState(""), [busy, setBusy] = useState(false);
  async function load() {
    setBusy(true); setStatus(""); setData(null);
    try {
      const response = await fetch("/api/portal", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ op:"usage", days, revision }) });
      const result = await response.json();
      if (!response.ok) throw Error(result.error || "Usage unavailable.");
      setData(result);
    } catch (e) { setStatus(e instanceof Error ? e.message : "Usage unavailable."); } finally { setBusy(false); }
  }
  const validRate = rate.trim() !== "" && Number.isFinite(Number(rate)) && Number(rate) >= 0 && Number(rate) <= 1000;
  return <section className="sp-card sp-stack">
    <h2>Usage and billing review</h2><label>Reporting period<select value={days} onChange={e => { setDays(Number(e.target.value)); setData(null); }} disabled={busy}><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option></select></label>
    <button className="sp-primary" disabled={busy} onClick={load}>Load usage</button>
    <p role="status">{busy ? "Loading usage…" : status}</p>
    {data && <><p>{!data.connected ? "Connect Retell to read call usage." : data.complete ? "Provider results retrieved." : "Partial report — more calls may exist. Do not use for billing."}</p>
      <div className="sp-row"><span>Calls · phone / web</span><b>{data.calls} · {data.phone} / {data.web}</b></div>
      <div className="sp-row"><span>Ended / failed to connect or error</span><b>{data.ended} / {data.failed}</b></div>
      <div className="sp-row"><span>Known call minutes</span><b>{(data.durationMs / 60000).toFixed(2)}</b></div>
      <div className="sp-row"><span>Provider-reported cost (cents)</span><b>{data.costCents.toFixed(2)}</b></div>
      <p>{data.missingCost} calls lack provider cost; {data.missingDuration} lack duration. Other providers, taxes and fees are excluded.</p>
      <div className="sp-row"><span>Upcoming appointments</span><b>{data.booking.upcoming}</b></div>
      <div className="sp-row"><span>Cancelled / rescheduled changes started in period</span><b>{data.booking.cancelled} / {data.booking.rescheduled}</b></div>
      <div className="sp-row"><span>Confirmation requests accepted</span><b>{data.booking.accepted}</b></div>
      <label>Optional proposed service rate (USD per minute)<input type="number" min="0" max="1000" step="0.01" value={rate} onChange={e => setRate(e.target.value)} /></label>
      {validRate && data.connected && data.complete && data.missingDuration === 0 && <p>Draft usage charge: USD {(Number(rate) * data.durationMs / 60000).toFixed(2)}. Review before invoicing. No payment is collected.</p>}
    </>}
  </section>;
}

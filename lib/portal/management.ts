import { allowedStagingValue, isStaging } from "../sara-deployment";
import { randomBytes } from "node:crypto";
import { tokens, candidates } from "./calendar";
import { isFree, matchesEvent, type Reservation } from "./booking";
import { db, external, mac, Problem, type Account } from "./server";

type Change = { action: "cancel" | "reschedule"; state: "checking" | "pending"; slot: number | null; end: number | null; attempt: string };
type Managed = Reservation & { change: Change | null };

export async function managedBookings(session: string): Promise<Managed[]> {
  const rows = await db("booking_list", { session });
  return rows.bookings;
}
export async function listBookings(a: Account, session: string) {
  const key = a.c.refresh && mac("calendar:" + a.id + ":" + a.c.refresh);
  return (await managedBookings(session)).map(({ ref, slot, end, change, calendarKey }) => ({
    ref, slot, end, canManage: !!key && key === calendarKey,
    change: change && { action: change.action, state: change.state, slot: change.slot },
  }));
}
const review = { status: "review", message: "Calendar change could not be verified. Keep both times blocked; retry this same action to reconcile." };
const success = { status: "done", message: "Calendar and appointment record updated." };
const iso = (sec: number) => new Date(sec * 1000).toISOString();
const base = "https://www.googleapis.com/calendar/v3";

export async function manageBooking(a: Account, session: string, ref: string, action: Change["action"], target: number | null) {
  const row = (await managedBookings(session)).find((x) => x.ref === ref);
  if (!row || !a.c.refresh || row.calendarKey !== mac("calendar:" + a.id + ":" + a.c.refresh))
    throw new Problem("Appointment not available for this connected calendar.", 404);
  if (row.change && (row.change.action !== action || row.change.slot !== target))
    throw new Problem("Resolve the existing change before starting another.", 409);
  const { access_token } = await tokens({ refresh_token: a.c.refresh, grant_type: "refresh_token" });
  const headers = { Authorization: "Bearer " + access_token, "Content-Type": "application/json" };
  const url = base + "/calendars/primary/events/" + encodeURIComponent(ref);
  const request = (method: string, init: RequestInit = {}, notify = false) => fetch(url + (method === "GET" ? "" : "?sendUpdates=" + (notify ? "all" : "none")), {
    method, headers, ...init, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(9000),
  });
  const change = row.change;
  const attempt = change?.attempt || randomBytes(16).toString("hex");
  const args = { session, ref, attempt };
  const end = change?.end ?? (target === null ? null : target + (row.end - row.slot));
  const finish = async () => {
    try { await db("booking_change_finish", args); return success; } catch { return review; }
  };
  const reconcile = async () => {
    try {
      const r = await request("GET");
      if (action === "cancel" && r.status === 410) return await finish();
      if (!r.ok) return review;
      const event = await r.json();
      if (action === "cancel" ? event.id === ref && event.status === "cancelled" :
        matchesEvent({ ...row, slot: target!, end: end! }, event)) return await finish();
    } catch { /* Keep ambiguous reservations intact. */ }
    return review;
  };
  if (change?.state === "pending") return reconcile();
  if (change) return review;
  if (action === "reschedule" && (!a.c.profile || target === null ||
    row.end - row.slot !== a.c.profile.duration * 60 || !candidates(a.c.profile).includes(target)))
    throw new Problem("Choose an available time with the original appointment duration.");
  await db("booking_change_reserve", { ...args, action, oldSlot: row.slot, slot: target, end, calendarKey: row.calendarKey });
  let etag: string;
  let notify = false;
  try {
    const event = await external(url, { headers });
    if (!matchesEvent(row, event) || typeof event.etag !== "string" || !event.etag)
      throw new Problem("Calendar event was changed outside Sara. Review it directly.");
    if (isStaging() && Array.isArray(event.attendees) &&
        event.attendees.some((person: { email?: string }) => !allowedStagingValue(person.email || "", "EMAIL")))
      throw new Problem("This test event contains an unapproved attendee.", 403);
    notify = Array.isArray(event.attendees) && event.attendees.length > 0;
    etag = event.etag;
    if (target !== null && end !== null) {
      const free = await external(base + "/freeBusy", { headers, method: "POST", body: JSON.stringify({
        timeMin: iso(target), timeMax: iso(end), items: [{ id: "primary" }],
      }) });
      const calendars = Object.values(free.calendars || {}) as { errors?: unknown[]; busy?: { start: string; end: string }[] }[];
      const cal = calendars.length === 1 ? calendars[0] : undefined;
      const blocks = cal?.busy?.map((b) => ({ start: Date.parse(b.start) / 1000, end: Date.parse(b.end) / 1000 }));
      if (!blocks || cal?.errors?.length || blocks.some(b => !Number.isFinite(b.start) || !Number.isFinite(b.end) || b.end <= b.start) ||
        !isFree(target, end, blocks))
        throw new Problem("That time is unavailable.", 409);
    }
    await db("booking_change_begin", args);
  } catch (e) {
    await db("booking_change_release", args);
    throw e;
  }
  try {
    const response = await request(action === "cancel" ? "DELETE" : "PATCH", {
      headers: { ...headers, "If-Match": etag },
      ...(action === "reschedule" ? { body: JSON.stringify({ start: { dateTime: iso(target!) }, end: { dateTime: iso(end!) } }) } : {}),
    }, notify);
    if (action === "cancel" && response.status === 204) return finish();
    if (action === "reschedule" && response.ok && matchesEvent({ ...row, slot: target!, end: end! }, await response.json())) return finish();
    if ([400, 401, 403, 412, 422, 429].includes(response.status)) {
      await db("booking_change_release", args);
      return { status: "retry", message: "Provider rejected the change. Refresh the calendar before trying again." };
    }
  } catch { /* Ambiguous write: read back with the same event ID. */ }
  return reconcile();
}

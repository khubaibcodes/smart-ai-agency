import { allowedStagingValue, allowProvider } from "../sara-deployment";
import { randomBytes } from "node:crypto";
import { managedBookings } from "./management";
import { matchesEvent } from "./booking";
import { tokens } from "./calendar";
import { db, external, mac, Problem, type Account } from "./server";

type Input = { channel: "email"; email: string } | { channel: "sms"; sid: string; token: string; number: string };
const api = "https://www.googleapis.com/calendar/v3/calendars/primary/events/";
export async function notification(a: Account, session: string, ref: string, input?: Input) {
  if (!a.c.profile || !a.c.refresh) throw new Problem("Connect the appointment calendar first.");
  const row = (await managedBookings(session)).find(x => x.ref === ref);
  if (!row || row.change || row.slot * 1000 <= Date.now() || row.calendarKey !== mac("calendar:" + a.id + ":" + a.c.refresh))
    throw new Problem("Only verified, unchanged upcoming appointments can be confirmed.", 409);
  const { access_token } = await tokens({ refresh_token: a.c.refresh, grant_type: "refresh_token" });
  const headers = { Authorization: "Bearer " + access_token, "Content-Type": "application/json" };
  const url = api + encodeURIComponent(ref);
  const event = await external(url, { headers });
  if (!matchesEvent(row, event) || typeof event.etag !== "string") throw new Problem("Review the event in Google Calendar first.", 409);
  const when = new Date(row.slot * 1000).toLocaleString("en-NZ", { timeZone: a.c.profile.zone, dateStyle: "full", timeStyle: "short" });
  const message = "Appointment confirmed at " + a.c.profile.business + " on " + when + " (" + a.c.profile.zone + "). Contact the business directly if you need to make a change.";
  const phone = typeof event.description === "string" ? /^Callback (\+[1-9]\d{7,14})$/.exec(event.description)?.[1] : undefined;
  if (!input) return { message, smsAvailable: !!phone, enabled: allowProvider("NOTIFICATIONS") };
  if (!allowProvider("NOTIFICATIONS")) throw new Problem("Live notifications are disabled.", 403);
  let destination = url + "?sendUpdates=all", init: RequestInit;
  if (input.channel === "email") {
    if (!allowedStagingValue(input.email, "EMAIL")) throw new Problem("Only the approved test email can receive staging invitations.", 403);
    // A separate email confirmation is a standard Google Calendar invitation.
    // Avoid notifying any pre-existing attendees a second time.
    if (event.attendees?.length) throw new Problem("This event already has attendees. Review their invitation in Google Calendar.", 409);
    init = { method: "PATCH", headers: { ...headers, "If-Match": event.etag }, body: JSON.stringify({ attendees: [{ email: input.email }] }) };
  } else {
    if (!phone || !allowedStagingValue(phone, "CALLER") || !allowedStagingValue(input.number, "PHONE") || !a.c.trunks?.[input.number]) throw new Problem("Use the workspace's verified SMS-capable Twilio line.");
    const auth = "Basic " + Buffer.from(input.sid + ":" + input.token).toString("base64");
    const twilio = "https://api.twilio.com/2010-04-01/Accounts/" + input.sid;
    const line = await external(twilio + "/IncomingPhoneNumbers.json?PhoneNumber=" + encodeURIComponent(input.number), { headers: { Authorization: auth } });
    if (!line.incoming_phone_numbers?.some((n: { phone_number: string; capabilities?: { sms?: boolean } }) => n.phone_number === input.number && n.capabilities?.sms === true))
      throw new Problem("This line does not support SMS.");
    destination = twilio + "/Messages.json";
    init = { method: "POST", headers: { Authorization: auth, "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ To: phone, From: input.number, Body: message }) };
  }
  const args = { session, ref, slot: row.slot, channel: input.channel, attempt: randomBytes(16).toString("hex") };
  await db("notification_begin", { ...args, calendarKey: row.calendarKey });
  try {
    const r = await fetch(destination, { ...init, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(9000) });
    if (r.ok) {
      await db("notification_finish", { ...args, state: "accepted" });
      return { status: "accepted", message: "Provider accepted the request. Delivery is not guaranteed." };
    }
    if ([400, 401, 403, 412, 422, 429].includes(r.status)) {
      await db("notification_release", args);
      return { status: "rejected", message: "Provider rejected the request. Check the recipient and connection." };
    }
  } catch { /* No automatic resend after a possibly accepted request. */ }
  try { await db("notification_finish", { ...args, state: "review" }); } catch { /* Pending state also blocks duplicate requests. */ }
  return { status: "review", message: "Delivery is uncertain. Check the provider; do not resend from Sara." };
}

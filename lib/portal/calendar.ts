import { external, origin, Problem, db, mac, type Account } from "./server";
import type { Profile } from "./profile";
export const callback = origin + "/api/portal/google";
export const scope =
  "https://www.googleapis.com/auth/calendar.events.owned https://www.googleapis.com/auth/calendar.freebusy";
export async function tokens(values: Record<string, string>) {
  return external(
    "https://oauth2.googleapis.com/token",
    {
      method: "POST",
      body: new URLSearchParams({
        client_id: process.env.SARA_GOOGLE_ID!,
        client_secret: process.env.SARA_GOOGLE_SECRET!,
        ...values,
      }),
    },
    "Reconnect Google Calendar.",
  );
}
export function candidates(p: Profile, now = Date.now()) {
  const format = new Intl.DateTimeFormat("en-US", {
    timeZone: p.zone,
    weekday: "short",
    hourCycle: "h23",
    hour: "2-digit",
    minute: "2-digit",
  });
  const slots: number[] = [];
  for (
    let t = Math.ceil((now + 3600000) / 900000) * 900;
    t * 1000 < now + 14 * 86400000;
    t += 900
  ) {
    const parts = Object.fromEntries(
      format.formatToParts(t * 1000).map((x) => [x.type, x.value]),
    );
    const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(
      parts.weekday,
    );
    const min = (Number(parts.hour) - p.start) * 60 + Number(parts.minute);
    if (
      p.days.includes(day) &&
      min >= 0 &&
      min % p.duration === 0 &&
      min + p.duration <= (p.end - p.start) * 60
    )
      slots.push(t);
  }
  return slots;
}
const iso = (s: number) => new Date(s * 1000).toISOString();
const base = "https://www.googleapis.com/calendar/v3";
export async function calendar(
  a: Account,
  p: Profile,
  book?: { slot: number; name: string; phone: string; ref: string },
) {
  if (!a.c.refresh) throw new Problem("Connect Google first.");
  const { access_token } = await tokens({
    refresh_token: a.c.refresh,
    grant_type: "refresh_token",
  });
  const headers = {
    Authorization: "Bearer " + access_token,
    "Content-Type": "application/json",
  };
  const times = candidates(p);
  if (!times.length) return { slots: [] };
  if (book && !times.includes(book.slot))
    throw new Problem("Time outside availability.");
  const ref = book && mac(a.id + ":" + book.ref);
  if (book) await db("hold", { id: a.id, slot: book.slot, ref });
  const data = await external(base + "/freeBusy", {
    headers,
    method: "POST",
    body: JSON.stringify({
      timeMin: iso(times[0]),
      timeMax: iso(times[times.length - 1] + p.duration * 60),
      items: [{ id: "primary" }],
    }),
  });
  const cal = data.calendars?.primary;
  if (cal?.errors?.length || !Array.isArray(cal?.busy))
    throw new Problem("Availability unavailable.");
  const slots = times.filter(
    (s) =>
      !cal.busy.some(
        (b: { start: string; end: string }) =>
          Date.parse(b.start) < (s + p.duration * 60) * 1000 &&
          Date.parse(b.end) > s * 1000,
      ),
  );
  if (!book)
    return {
      zone: p.zone,
      slots: slots
        .slice(0, 24)
        .map((slot) => ({
          slot,
          time: new Date(slot * 1000).toLocaleString("en-NZ", {
            timeZone: p.zone,
            dateStyle: "full",
            timeStyle: "short",
          }),
        })),
    };
  if (!slots.includes(book.slot)) {
    await db("finish", { id: a.id, ref, ok: false });
    throw new Problem("Time unavailable.");
  }
  const event = await external(base + "/calendars/primary/events", {
    method: "POST",
    headers,
    body: JSON.stringify({
      id: ref,
      summary: "Appointment · " + book.name,
      description: "Callback " + book.phone,
      visibility: "private",
      start: { dateTime: iso(book.slot) },
      end: { dateTime: iso(book.slot + p.duration * 60) },
    }),
  });
  if (event.status !== "confirmed") throw new Problem("Booking unconfirmed.");
  await db("finish", { id: a.id, ref, ok: true });
  return { confirmed: true, slot: book.slot };
}

import { randomBytes } from "node:crypto";
import {
  bookAppointment,
  isFree,
  matchesEvent,
  type Booking,
  type Reservation,
  type WriteResult,
} from "./booking";
import { external, origin, Problem, db, mac, type Account } from "./server";
import { googleConfig, isStaging } from "../sara-deployment";
import type { Profile } from "./profile";
export const callback = origin + "/api/portal/google";
export const scope =
  "https://www.googleapis.com/auth/calendar.events.owned https://www.googleapis.com/auth/calendar.freebusy" + (isStaging() ? " openid email" : "");
export async function tokens(values: Record<string, string>) {
  const config = googleConfig();
  const result = await external(
    "https://oauth2.googleapis.com/token",
    {
      method: "POST",
      body: new URLSearchParams({
        client_id: config.id!,
        client_secret: config.secret!,
        ...values,
      }),
    },
    "Reconnect Google Calendar.",
  );
  if (isStaging()) {
    if (!config.email || !result.access_token) throw new Problem("Configure the staging Google identity.", 403);
    const identity = await external("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: "Bearer " + result.access_token },
    });
    if (identity.email_verified !== true || identity.email?.toLowerCase() !== config.email.toLowerCase())
      throw new Problem("Only the approved test Google account can be connected to staging.", 403);
  }
  return result;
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
  reviewPending = false,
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
  const times = candidates(p),
    duration = p.duration * 60;
  const eventUrl = base + "/calendars/primary/events";
  const reserved = async (start: number, end: number) => {
    const data = await db("booking_reserved", { id: a.id, start, end });
    if (!Array.isArray(data.reserved))
      throw new Problem("Availability unavailable.");
    return data.reserved as Reservation[];
  };
  const busy = async (start: number, end: number) => {
    const data = await external(base + "/freeBusy", {
      headers,
      method: "POST",
      body: JSON.stringify({
        timeMin: iso(start),
        timeMax: iso(end),
        items: [{ id: "primary" }],
      }),
    });
    const calendars = Object.values(data.calendars || {});
    const cal = data.calendars?.primary ?? (calendars.length === 1 ? calendars[0] : undefined);
    if (cal?.errors?.length || !Array.isArray(cal?.busy))
      throw new Problem("Availability unavailable.");
    const blocks = cal.busy.map((b: { start: string; end: string }) => ({
      start: Date.parse(b.start) / 1000,
      end: Date.parse(b.end) / 1000,
    }));
    if (
      blocks.some(
        (b: { start: number; end: number }) =>
          !Number.isFinite(b.start) ||
          !Number.isFinite(b.end) ||
          b.end <= b.start,
      )
    )
      throw new Problem("Availability unavailable.");
    return blocks as { start: number; end: number }[];
  };

  const calendarKey = mac("calendar:" + a.id + ":" + a.c.refresh);
  const retrieve = async (ref: string) =>
    external(eventUrl + "/" + encodeURIComponent(ref), { headers });
  const confirm = async (r: Reservation) => {
    await db("booking_confirm", { id: a.id, ref: r.ref, attempt: r.attempt });
  };

  if (book) {
    const ref = mac(a.id + ":" + book.ref);
    const request: Booking = {
      ...book,
      ref,
      end: book.slot + duration,
      attempt: randomBytes(16).toString("hex"),
      calendarKey,
    };
    const lookup = async (ref: string): Promise<Reservation | null> =>
      (await db("booking_lookup", { id: a.id, ref })).booking;
    return bookAppointment(request, {
      lookup,
      free: async () =>
        times.includes(book.slot) &&
        isFree(book.slot, request.end, await busy(book.slot, request.end)),
      reserve: async (b) => {
        try {
          // Only opaque identifiers and timing metadata cross the storage bridge.
          await db("booking_reserve", {
            id: a.id,
            ref: b.ref,
            slot: b.slot,
            end: b.end,
            attempt: b.attempt,
            calendarKey: b.calendarKey,
          });
          return true;
        } catch (e) {
          if (e instanceof Problem && e.status === 409) return false;
          throw e;
        }
      },
      begin: async (b) => {
        await db("booking_begin", { id: a.id, ref: b.ref, attempt: b.attempt });
      },
      release: async (b) => {
        await db("booking_release", {
          id: a.id,
          ref: b.ref,
          attempt: b.attempt,
        });
      },
      confirm,
      insert: async (b): Promise<WriteResult> => {
        // Retain the HTTP status so definitive rejections can be distinguished
        // from an ambiguous timeout, duplicate ID or upstream failure.
        const response = await fetch(eventUrl, {
          method: "POST",
          headers,
          cache: "no-store",
          redirect: "error",
          signal: AbortSignal.timeout(9000),
          body: JSON.stringify({
            id: b.ref,
            summary: "Appointment · " + b.name,
            description: "Callback " + b.phone,
            visibility: "private",
            start: { dateTime: iso(b.slot) },
            end: { dateTime: iso(b.end) },
          }),
        });
        if (response.ok)
          return { kind: "created", event: await response.json() };
        if ([400, 401, 403, 404, 422, 429].includes(response.status))
          return { kind: "rejected" };
        return { kind: "unknown" };
      },
      retrieve,
    });
  }

  if (!times.length)
    return { zone: p.zone, slots: [], unconfirmed: 0, reviewTimes: [] };
  const start = times[0],
    end = times[times.length - 1] + duration;
  const [googleBlocks, reservations] = await Promise.all([
    busy(start, end),
    reserved(start, end),
  ]);
  // Only the signed-in dashboard preview attempts background reconciliation.
  // Keep the phone availability tool fast and never expose reservation identifiers.
  if (reviewPending) {
    const pending = reservations.filter(
      (r) =>
        r.state === "pending" && r.attempt && r.calendarKey === calendarKey,
    );
    await Promise.all(
      pending.slice(0, 10).map(async (r) => {
        try {
          if (matchesEvent(r, await retrieve(r.ref))) {
            await confirm(r);
            r.state = "confirmed";
          }
        } catch {
          /* Unknown outcomes remain blocked for staff review. */
        }
      }),
    );
  }
  const blocks = [
    ...googleBlocks,
    ...reservations.map((r) => ({ start: r.slot, end: r.end })),
  ];
  const slots = times.filter((s) => isFree(s, s + duration, blocks));
  const label = (slot: number) =>
    new Date(slot * 1000).toLocaleString("en-NZ", {
      timeZone: p.zone,
      dateStyle: "full",
      timeStyle: "short",
    });
  const unresolved = reservations.filter((r) => r.state === "pending");
  return {
    zone: p.zone,
    unconfirmed: unresolved.length,
    ...(reviewPending
      ? {
          reviewTimes: unresolved
            .map((r) => r.slot)
            .sort((a, b) => a - b)
            .slice(0, 5)
            .map(label),
        }
      : {}),
    slots: slots.slice(0, 24).map((slot) => ({ slot, time: label(slot) })),
  };
}

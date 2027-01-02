"use client";
import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";
import { AGENCY, CALL_LABEL, TEAM_PHONES } from "@/lib/constants";
import { daytimeSlots } from "@/lib/meeting-times";
import PhoneNumber from "@/components/common/PhoneNumber";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const date = (s: number) => new Date(s * 1000);
const dayOf = (s: number) =>
  date(s).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
const timeOf = (s: number) =>
  date(s).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
function calendar(slot: number) {
  const stamp = (s: number) =>
    date(s).toISOString().replace(/[-:]/g, "").replace(".000", "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Smart AI Solutions//Discovery//EN",
    "BEGIN:VEVENT",
    "UID:discovery-" + slot + "@smartaiaoltions.com",
    "DTSTAMP:" + stamp(Date.now() / 1000),
    "DTSTART:" + stamp(slot),
    "DTEND:" + stamp(slot + 1800),
    "SUMMARY:Smart AI Solutions discovery call",
    "DESCRIPTION:Start your WhatsApp call at " + AGENCY.whatsapp.url,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ];
  return (
    "data:text/calendar;charset=utf-8," + encodeURIComponent(lines.join("\r\n"))
  );
}

const visitorZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

export default function DiscoveryCalendar() {
  const [slots, setSlots] = useState<number[]>([]);
  const [slot, select] = useState(0);
  const [state, set] = useState("loading");
  const [error, warn] = useState("");
  const [busy, lock] = useState(false);
  const [token, key] = useState("");
  useEffect(() => {
    let controller: AbortController;
    function load() {
      controller?.abort();
      controller = new AbortController();
      const signal = controller.signal;
      const ref = location.hash.match(/^#meeting=([a-f0-9]{64})$/)?.[1] || "";

      key(ref);
      set("loading");
      warn("");
      select(0);
      if (ref) document.getElementById("book")?.scrollIntoView();
      // Never leave the visitor on "Checking availability…": if the calendar
      // hasn't answered in 12 seconds, show the other ways to reach us.
      const slow = window.setTimeout(() => controller.abort(), 12000);
      fetch("/api/meetings", {
        signal,
        cache: "no-store",
        ...(ref
          ? {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ action: "meetingStatus", token: ref }),
            }
          : {}),
      })
        .then(async (r) => {
          const result = await r.json();
          if (signal.aborted) return;
          if (!r.ok) {
            set(r.status === 410 ? "expired" : "offline");
            return;
          }
          const times = daytimeSlots(result.slots || [], visitorZone());
          select(ref ? result.slot : times[0] || 0);
          setSlots(times);
          set(ref ? result.state : times.length ? "choose" : "offline");
        })
        .catch(() => {
          // An abort from our own timeout still needs the fallback; an abort
          // from a newer load does not (it has already reset the state).
          if (controller.signal === signal) set("offline");
        })
        .finally(() => window.clearTimeout(slow));
    }
    load();
    window.addEventListener("hashchange", load);
    return () => {
      controller?.abort();
      window.removeEventListener("hashchange", load);
    };
  }, []);
  async function submit(action: string, form?: FormData) {
    lock(true);
    warn("");
    try {
      const r = await fetch("/api/meetings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          form
            ? {
                action,
                slot,
                name: form.get("name"),
                email: form.get("email"),
                timeZone: visitorZone(),
              }
            : { action, token },
        ),
      });
      if (r.status === 410) return set("expired");
      if (!r.ok)
        return warn(
          r.status === 409
            ? "This time is taken or you already have a reservation. Check your email or refresh for new times."
            : r.status === 429
              ? "Booking limit reached. Please send us a message instead."
              : r.status === 400
                ? "Check your name and email."
                : "Please try again or send us a message.",
        );
      const result = await r.json();
      set(result.held ? "held" : result.state);
    } catch {
      warn(
        "Connection interrupted. Check your email or reload to check the booking.",
      );
    } finally {
      lock(false);
    }
  }
  return (
    <section id="book" className="scroll-mt-24 px-4 py-12">
      <div className="mx-auto grid max-w-5xl gap-7 border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-6 shadow-xl shadow-blue-950/5 md:grid-cols-2 md:p-10">
        <div>
          <CalendarDays className="mb-4 size-9 text-blue-700" />
          <h2 className="text-3xl font-bold">Book a free 30-minute call</h2>
          <p className="my-4">
            Tell us about a call you often miss, and we’ll talk through how Sara
            would answer it. We meet on WhatsApp, and you start the call.
          </p>
          <p className="mb-4 text-sm">
            Times are shown in your own time zone. We’re in Pakistan, so some are
            early morning or evening for us. That’s fine.
          </p>
          <a href="#enquiry" className="font-semibold text-blue-700 underline">
            Prefer to send a message?
          </a>
        </div>
        <div
          aria-live="polite"
          className="min-w-0 space-y-4 border border-[var(--hairline)] bg-white p-5"
        >
          {state === "loading" && "Checking availability…"}
          {state === "offline" && (
            <div className="space-y-3">
              <p className="font-semibold">
                The calendar isn’t showing times right now.
              </p>
              <p className="text-sm text-muted-foreground">
                Call us, or send a message and we’ll reply {AGENCY.responseTime}.
              </p>
              <p className="text-sm font-semibold">{CALL_LABEL}</p>
              {TEAM_PHONES.map((phone) => (
                <PhoneNumber
                  key={phone.id}
                  phone={phone}
                  className="flex min-h-11 items-center border border-[var(--hairline-strong)] px-4 font-semibold hover:border-[var(--brand-primary)]"
                />
              ))}
              <a
                href="#enquiry"
                className="flex min-h-11 items-center justify-center bg-[var(--brand-primary)] px-4 font-semibold text-white"
              >
                Send a message
              </a>
            </div>
          )}
          {state === "expired" && (
            <>
              This link has expired.{" "}
              <a className="underline" href="#book">
                Choose another time
              </a>
            </>
          )}
          {state === "choose" && (
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                void submit("reserve", new FormData(e.currentTarget));
              }}
            >
              <p className="text-sm font-semibold">
                Your time · {visitorZone()}
              </p>
              <select
                aria-label="Day"
                className="w-full rounded-xl border p-3"
                value={dayOf(slot)}
                onChange={(e) =>
                  select(slots.find((s) => dayOf(s) === e.target.value)!)
                }
              >
                {Array.from(new Set(slots.map(dayOf))).map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
              <select
                aria-label="Start time"
                className="w-full rounded-xl border p-3"
                value={slot}
                onChange={(e) => select(Number(e.target.value))}
              >
                {slots
                  .filter((s) => dayOf(s) === dayOf(slot))
                  .map((s) => (
                    <option key={s} value={s}>
                      {timeOf(s)}
                    </option>
                  ))}
              </select>
              <Input
                required
                name="name"
                autoComplete="name"
                minLength={2}
                maxLength={80}
                aria-label="Your name"
                placeholder="Your name"
              />
              <Input
                required
                name="email"
                type="email"
                autoComplete="email"
                aria-label="Your email"
                placeholder="Email address"
              />
              <Button
                type="submit"
                disabled={busy}
                className="w-full rounded-full"
              >
                {busy ? "Checking…" : "Email me a booking link"}
              </Button>
              <p className="text-xs">
                Confirm by email within 15 minutes. No marketing sign-up.
              </p>
            </form>
          )}
          {slot > 0 && state !== "choose" && (
            <strong>
              {dayOf(slot)} · {timeOf(slot)}
            </strong>
          )}
          {state === "held" && (
            <p>
              Check your inbox and spam folder. Open the link and confirm within
              15 minutes to secure your time.
            </p>
          )}
          {state === "pending" && (
            <Button disabled={busy} onClick={() => submit("confirmMeeting")}>
              Confirm my call
            </Button>
          )}
          {state === "confirmed" && (
            <>
              <p>
                Booking confirmed. At your appointment,{" "}
                <a className="underline" href={AGENCY.whatsapp.url}>
                  open WhatsApp
                </a>{" "}
                and call {AGENCY.whatsapp.display}. Keep your email to manage this booking.
              </p>
              <a
                className="block font-semibold text-blue-700"
                download="discovery.ics"
                href={calendar(slot)}
              >
                Add to calendar ↓
              </a>
            </>
          )}
          {["pending", "confirmed"].includes(state) && (
            <button
              disabled={busy}
              className="block text-sm underline"
              onClick={() => {
                if (window.confirm("Release this time?"))
                  void submit("cancelMeeting");
              }}
            >
              Cancel booking
            </button>
          )}
          {state === "cancelled" && (
            <p>
              Booking cancelled.{" "}
              <a href="#book" className="underline">
                Choose another time
              </a>
            </p>
          )}
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

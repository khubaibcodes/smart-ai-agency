"use client";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import {
  AudioLines,
  LayoutDashboard,
  Building2,
  Mic,
  CalendarDays,
  Layers,
  Phone,
  Users,
  LogOut,
  CheckCircle2,
  Circle,
  ArrowRight,
  LockKeyhole,
  History,
  ChartNoAxesCombined,
} from "lucide-react";
import {
  accents,
  businessPhone,
  empty,
  profileSchema,
  type PortalView,
  type Profile,
} from "@/lib/portal/profile";
import { Agents, Packages, AccentPicker } from "./Onboarding";
import BrowserVoice from "./BrowserVoice";
import CallbackQueue from "./CallbackQueue";
import AgencyLedger from "./AgencyLedger";
import Subscriptions from "./Subscriptions";
import Billing from "./Billing";
import CallHistory from "./CallHistory";
import ClientManager from "./ClientManager";
import LiveConversation from "@/components/sections/LiveConversation";

const sections = [
  "Overview",
  "Business",
  "Voice studio",
  "Packages",
  "Calendar",
  "Connections",
  "Call history",
  process.env.NEXT_PUBLIC_SARA_MANAGED_CLIENTS==="yes" ? "Clients" : "Client access",
  "Profitability",
  "Billing",
];
const icons = [
  LayoutDashboard,
  Building2,
  Mic,
  Layers,
  CalendarDays,
  Phone,
  History,
  Users,
  ChartNoAxesCombined,
  Layers,
];
const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const hours = (n: number) => String(n).padStart(2, "0") + ":00";
const endpoint = "/api/portal";
function Availability({
  slots,
  zone,
  duration,
}: {
  slots: number[];
  zone: string;
  duration: number;
}) {
  const day = new Intl.DateTimeFormat("en-NZ", {
    timeZone: zone,
    weekday: "long",
    day: "numeric",
    month: "short",
  });
  const time = new Intl.DateTimeFormat("en-NZ", {
    timeZone: zone,
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
  const groups = new Map<string, Date[]>();
  for (const slot of slots) {
    const date = new Date(slot * 1000);
    const label = day.format(date);
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label)!.push(date);
  }
  return (
    <section className="sp-availability" aria-label="Available appointments">
      <h3>Upcoming openings</h3>
      <p>
        {zone.replaceAll("_", " ")} · {duration} minutes · Preview only
      </p>
      {Array.from(groups, ([label, times]) => (
        <div key={label}>
          <h4>{label}</h4>
          <ul>
            {times.map((date) => (
              <li key={date.getTime()}>
                <time dateTime={date.toISOString()}>{time.format(date)}</time>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
type Call = { id: string; status: string; start?: number; seconds: number };
function PackagePreference({owner,children}:{owner:boolean;children:ReactNode}){
  if(!owner||process.env.NEXT_PUBLIC_SARA_SUBSCRIPTIONS!=="yes")return <>{children}</>;
  return <details className="sp-card"><summary>Agency workspace preference</summary>{children}</details>;
}

function logo() {
  return (
    <div className="sp-logo">
      <AudioLines size={34} />
      Sara<span>Studio</span>
    </div>
  );
}
function orb() {
  return (
    <Image
      src="/sara/orb.webp"
      alt=""
      width={240}
      height={240}
      className="sp-orb"
      unoptimized
      priority
    />
  );
}
function form(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget));
}
export default function Portal() {
  const [account, set] = useState<PortalView | null>(null),
    [loading, load] = useState(true),
    [busy, lock] = useState(false),
    [message, say] = useState(""),
    [email, identify] = useState(""),
    [sent, challenge] = useState(false),
    [page, go] = useState(0),
    [p, draft] = useState<Profile>(empty),
    [calls, history] = useState<Call[] | null>(null),
    [slots, available] = useState<number[]>([]);
  useEffect(() => {
    document
      .querySelector(".sp-frame nav [aria-current]")
      ?.scrollIntoView({ inline: "nearest", block: "nearest" });
  }, [page]);
  const [clientFilter,filterClient]=useState("");
  function move(i: number, clientEmail="") {
    filterClient(clientEmail);
    available([]);
    go(i);
    say("");
    window.scrollTo({ top: 0 });
  }
  function edit(patch: Partial<Profile>) {
    draft((old) => ({ ...old, ...patch }));
    say("");
    available([]);
  }
  useEffect(() => {
    let active = true;
    fetch(endpoint, { cache: "no-store" })
      .then(async (r) => {
        if (r.status === 401) return;
        if (!r.ok) throw Error();
        const a = await r.json();
        if (active) {
          set(a);
          draft(a.profile);
          const status = new URLSearchParams(location.search).get("calendar");
          if (status) {
            go(4);
            say(
              status === "connected"
                ? "Google Calendar connected."
                : "Calendar sign-in incomplete. Please retry.",
            );
            window.history.replaceState(null, "", "/portal");
          }
        }
      })
      .catch(() => say("Portal unavailable. Please reload."))
      .finally(() => {
        if (active) load(false);
      });
    return () => {
      active = false;
    };
  }, []);
  async function run(op: string, data: object = {}, next?: number) {
    if (busy) return;
    if (op === "availability") available([]);
    lock(true);
    say("");
    try {
      if (op === "analyze") {
        const r = await fetch("/api/receptionist/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        const result = await r.json();
        if (!r.ok)
          throw Error("Could not import that site. Enter your details below.");
        const info = result.profile;
        edit({
          business: info.name.slice(0, 110),
          services: info.services.join("\n").slice(0, 2000),
          instructions: [info.description, ...info.hours]
            .join("\n")
            .slice(0, 1500),
        });
        say(
          "Review the imported details, then choose your booking hours separately.",
        );
        return;
      }
      const r = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, op, revision: account?.revision }),
      });
      const result = await r.json();
      if (!r.ok) {
        if (r.status === 401 && account) {
          window.location.replace("/portal");
          return;
        }
        throw Error(result.error || "Please check your settings.");
      }
      if (op === "request") {
        challenge(true);
        say(
          "If this address has access, a code will arrive shortly. It expires in 10 minutes.",
        );
        return;
      }
      if (op === "verify" || op === "logout") {
        window.location.replace("/portal");
        return;
      }
      if (op === "google") {
        window.location.assign(result.url);
        return;
      }
      if (op === "calls") {
        history(result.calls);
        return;
      }
      if (op === "availability") {
        available(result.slots.map((s: { slot: number }) => s.slot));
        say(
          (result.slots.length
            ? "Calendar checked. No appointments were created."
            : "No available times in the next two weeks.") +
            (result.unconfirmed
              ? " " + result.unconfirmed + " unconfirmed reservation(s) are blocked. " +
                (result.reviewTimes?.length ? "First affected times (" + result.zone + "): " + result.reviewTimes.join("; ") + ". " : "") +
                "Check Google Calendar and resolve with the team before offering those times."
              : ""),
        );
        return;
      }
      set(result);
      if (op === "profile") draft(result.profile);
      if (next !== undefined) move(next);
      say(
        (
          {
            profile: "Saved to your workspace.",
            retell: "Voice library connected. Select a voice in Voice studio.",
            sync: "Agent synced with Retell.",
            twilio: result.routeReady
              ? "Number and SIP route verified. Calling remains off."
              : "Number verified. SIP routing still needs setup.",
            access: "Access updated. Share the portal link privately.",
            disconnect: "Calendar disconnected.",
          } as Record<string, string>
        )[op] || "Updated.",
      );
    } catch (e) {
      say(e instanceof Error ? e.message : "Please retry.");
    } finally {
      lock(false);
    }
  }
  const notice = (
    <div role="status" className="sp-status">
      {busy ? "Working…" : message}
    </div>
  );
  if (loading) return <div className="sp-loading">Opening Sara…</div>;
  if (!account)
    return (
      <div className="sp-login">
        <div className="sp-box">
          <div className="sp-poster">
            {logo()}
            <div className="sp-glow">{orb()}</div>
            <div>
              <small>PRIVATE WORKSPACE</small>
              <h1>Your calls, in good hands.</h1>
              <p>
                Shape how your receptionist sounds, what it knows and when it
                can book.
              </p>
            </div>
          </div>
          <div className="sp-entry">
            <LockKeyhole color="#2258e8" />
            <h2>{sent ? "Check your email" : "Welcome back"}</h2>
            <p>
              {sent
                ? "Enter the eight-digit code for " + email
                : "Sign in with the email your agency approved."}
            </p>
            <form
              onSubmit={(e) =>
                run(sent ? "verify" : "request", { ...form(e), email })
              }
            >
              {sent ? (
                <label>
                  Sign-in code
                  <input
                    key="challenge"
                    required
                    pattern="[0-9]{8}"
                    maxLength={8}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    name="code"
                  />
                </label>
              ) : (
                <label>
                  Business email
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => identify(e.target.value)}
                    placeholder="you@business.com"
                    autoComplete="email"
                  />
                </label>
              )}
              <button className="sp-primary" disabled={busy}>
                {sent ? "Sign in" : "Email me a code"}
                <ArrowRight size={17} />
              </button>
            </form>
            {sent && (
              <button
                className="sp-link"
                onClick={() => {
                  challenge(false);
                  say("");
                }}
              >
                Change email or resend
              </button>
            )}
            {notice}
            <p className="sp-help">
              Need access?{" "}
              <a href="mailto:smrtaisolutions@gmail.com">
                Contact Smart AI Solutions
              </a>
            </p>
          </div>
        </div>
      </div>
    );
  const a = account,
    dirty = JSON.stringify(p) !== JSON.stringify(a.profile);
  const voice = a.voices.find((v) => v.id === p.voice);
  const greeting =
    "Hi, I’m " +
    p.agent +
    ", the AI receptionist at " +
    (p.business || "your business") +
    ". " +
    (p.greeting || "How can I help?");
  const checklist: [string, string, boolean, number][] = [
    [
      "Business details",
      a.profile.business || "Add your services and frequently asked questions",
      !!a.profile.business,
      1,
    ],
    [
      "Business phone",
      a.profile.businessPhone
        ? a.profile.businessPhone + " · Unverified"
        : "Optional · Add a contact number",
      !!a.profile.businessPhone,
      1,
    ],
    [
      "Receptionist",
      a.profile.accent
        ? [
            a.profile.agent,
            a.profile.gender,
            a.profile.style,
            a.profile.accent === "Any" ? "Any accent" : a.profile.accent,
          ].join(" · ")
        : "Choose a name, voice and accent",
      !!a.profile.accent,
      2,
    ],
    [
      "Package",
      a.profile.plan || "Choose a monthly budget or decide later",
      !!a.profile.plan,
      3,
    ],
  ];
  const requiredSteps = checklist.filter(
    ([label]) => label !== "Business phone",
  );
  const nextStep = requiredSteps.find((step) => !step[2]);
  const count = requiredSteps.filter((t) => t[2]).length;
  function save(next?: number) {
    if (!businessPhone.safeParse(p.businessPhone || "").success) {
      move(1);
      say(
        "Enter a phone number with + and the country code, or leave it blank.",
      );
      return;
    }
    if (!p.business.trim() || !p.industry.trim() || !p.services.trim()) {
      move(1);
      say(
        "Enter your business name, industry and services first. Your other choices are kept here until you save.",
      );
      return;
    }
    if (!profileSchema.safeParse(p).success) {
      say(
        "Check your business name, industry, services, receptionist name and hours. Select at least one open day.",
      );
      return;
    }
    void run(
      "profile",
      { profile: page === 2 ? { ...p, accent: p.accent || "Any" } : p },
      next,
    );
  }
  function action(op: string, data: object = {}) {
    if (dirty) {
      say("Save your profile changes first.");
      return;
    }
    void run(op, data);
  }
  const saveButton = (next?: number) => (
    <button className="sp-primary" disabled={busy} onClick={() => save(next)}>
      {next === 0
        ? "Save and finish"
        : next
          ? "Save and continue"
          : "Save changes"}
      <ArrowRight size={16} />
    </button>
  );
  return (
    <div className="sp-frame">
      <aside>
        {logo()}
        <nav aria-label="Workspace">
          {sections.map((s, i) => {
            if(i===9 ? process.env.NEXT_PUBLIC_SARA_BILLING!=="yes" :
              (i>=7&&!a.owner)||(i===8&&process.env.NEXT_PUBLIC_SARA_AGENCY_LEDGER!=="yes"))return null;
            const Icon = icons[i];
            return (
              <button
                key={s}
                aria-current={page === i ? "page" : undefined}
                onClick={() => move(i)}
              >
                <Icon size={18} />
                {s}
              </button>
            );
          })}
        </nav>
        <div className="sp-user">
          <p>{a.email}</p>
          <button className="sp-link" onClick={() => run("logout")}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>
      <div className="sp-body">
        <header>
          <div>
            <small>{a.owner ? "AGENCY OWNER" : "CLIENT WORKSPACE"}</small>
            <h1>{sections[page]}</h1>
          </div>
          <span className="sp-badge">
            {a.phone ? "Line linked" : "Calls off"}
          </span>
        </header>
        {notice}
        {dirty && (
          <div className="sp-row sp-unsaved">
            Unsaved changes{" "}
            <button className="sp-link" onClick={() => draft(a.profile)}>
              Discard
            </button>
            {saveButton()}
          </div>
        )}
        <fieldset disabled={busy} key={page} className="sp-stack">
          {page === 0 && (
            <>
              <div className="sp-banner">
                <div>
                  <small>YOUR RECEPTIONIST</small>
                  <h2>{p.business || "Let’s set up Sara"}</h2>
                  <p>
                    {a.profile.business
                      ? greeting
                      : "Start with your business details. Test the conversation before connecting a phone line."}
                  </p>
                  <button
                    className="sp-light"
                    onClick={() => move(nextStep?.[3] ?? 2)}
                  >
                    {!a.profile.business
                      ? "Start setup"
                      : nextStep
                        ? "Continue setup"
                        : "Test receptionist"}{" "}
                    <ArrowRight size={16} />
                  </button>
                </div>
                {orb()}
              </div>
              <div className="sp-stats">
                {[
                  ["Setup", count + " / " + requiredSteps.length],
                  ["Upcoming bookings", a.upcoming],
                  ["Duration", p.duration + " min"],
                ].map(([label, value]) => (
                  <div key={label} className="sp-card">
                    <p>{label}</p>
                    <b>{value}</b>
                  </div>
                ))}
              </div>
              {process.env.NEXT_PUBLIC_SARA_CALLBACKS === "yes" && (
                <CallbackQueue key={a.email} viewer={a.email} />
              )}
              <section className="sp-card">
                <h2>Setup checklist</h2>
                <p>
                  Three steps to save your preferences. A phone number is
                  optional.
                </p>
                <progress
                  aria-label="Setup progress"
                  value={count}
                  max={requiredSteps.length}
                />
                {checklist.map(([label, note, done, index]) => (
                  <button
                    key={label}
                    className="sp-step"
                    onClick={() => move(index)}
                  >
                    {done ? (
                      <CheckCircle2 color="#098068" />
                    ) : (
                      <Circle color="#9cadc8" />
                    )}
                    <span>
                      <span className="sr-only">
                        {done ? "Complete" : "Pending"}{" "}
                      </span>
                      {label}
                      <p>{note}</p>
                    </span>
                    <ArrowRight size={17} />
                  </button>
                ))}
              </section>
              <section className="sp-card sp-stack">
                <h2>Calendar and phone setup</h2>
                <p>
                  {a.calendar ? "Calendar connected" : "Calendar optional"} ·{" "}
                  {a.synced ? "Agent synced" : "Agent setup pending"} ·{" "}
                  {a.phone ? "Phone linked" : "No phone linked"}
                </p>
                <div className="sp-row">
                  <button className="sp-soft" onClick={() => move(4)}>
                    Calendar settings
                  </button>
                  <button className="sp-link" onClick={() => move(5)}>
                    Connections
                  </button>
                </div>
              </section>
            </>
          )}
          {page === 1 && (
            <section className="sp-card sp-stack">
              <h2>Tell Sara about your business</h2>
              <form
                className="sp-inline"
                onSubmit={(e) => run("analyze", form(e))}
              >
                <label>
                  Public website · optional
                  <input
                    name="url"
                    type="url"
                    required
                    placeholder="https://example.com"
                  />
                </label>
                <button className="sp-soft">Import details</button>
              </form>
              <div className="sp-grid">
                <label>
                  Business name
                  <input
                    value={p.business}
                    maxLength={110}
                    onChange={(e) => edit({ business: e.target.value })}
                  />
                </label>
                <label>
                  Industry
                  <input
                    value={p.industry}
                    maxLength={100}
                    placeholder="Plumbing"
                    onChange={(e) => edit({ industry: e.target.value })}
                  />
                </label>
              </div>
              <label>
                Business phone · optional
                <input
                  type="tel"
                  autoComplete="tel"
                  placeholder="+64 21 123 4567"
                  maxLength={32}
                  value={p.businessPhone ?? ""}
                  aria-describedby="phone-note"
                  onChange={(e) => edit({ businessPhone: e.target.value })}
                />
              </label>
              <p id="phone-note">
                Include the country code. This saves an unverified contact
                number only. No texts, calls or routing changes.
              </p>
              <label>
                Services
                <textarea
                  rows={5}
                  value={p.services}
                  maxLength={2000}
                  placeholder="Add one service per line"
                  onChange={(e) => edit({ services: e.target.value })}
                />
              </label>
              <label>
                Service area, common questions and instructions
                <textarea
                  rows={5}
                  value={p.instructions}
                  maxLength={1500}
                  onChange={(e) => edit({ instructions: e.target.value })}
                />
              </label>
              <p>
                Only include information you want shared with callers. Never
                enter passwords or private customer details.
              </p>
              {saveButton(2)}
            </section>
          )}
          {page === 2 && (
            <>
              <BrowserVoice
                key={a.email + ":" + a.revision}
                account={a}
                dirty={dirty || busy}
                connections={() => move(5)}
              >
                <p>{greeting}</p>
                <LiveConversation
                  key={JSON.stringify(p)}
                  profile={{
                    name: p.business || "Example business",
                    description:
                      p.style + " · " + p.industry + " " + p.instructions,
                    services: p.services.split("\n"),
                    hours: [
                      p.days.map((i) => days[i]).join(", ") +
                        " " +
                        hours(p.start) +
                        " to " +
                        hours(p.end) +
                        " " +
                        p.zone,
                    ],
                  }}
                  agentName={p.agent || "Sara"}
                  locale={
                    p.accent && p.accent !== "Any"
                      ? accents[p.accent]
                      : undefined
                  }
                  voice={p.gender}
                  speed={p.speed}
                  greeting={greeting}
                />
              </BrowserVoice>
              <Agents p={p} edit={edit} />
              <section className="sp-card sp-stack">
                <h2>Make the voice your own</h2>
                <div className="sp-grid">
                  <label>
                    Receptionist name
                    <input
                      value={p.agent}
                      maxLength={40}
                      onChange={(e) => edit({ agent: e.target.value })}
                    />
                  </label>
                  <label>
                    Personality
                    <select
                      value={p.style}
                      onChange={(e) =>
                        edit({ style: e.target.value as Profile["style"] })
                      }
                    >
                      {["Friendly", "Professional", "Relaxed"].map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="sp-grid">
                  {(["female", "male"] as const).map((g) => (
                    <button
                      key={g}
                      className="sp-choice"
                      aria-pressed={p.gender === g}
                      onClick={() =>
                        edit({
                          gender: g,
                          voice: p.gender === g ? p.voice : "",
                        })
                      }
                    >
                      <AudioLines />
                      {g === "female" ? "Female" : "Male"}
                    </button>
                  ))}
                </div>
                <AccentPicker
                  p={p}
                  edit={edit}
                  voices={a.voices}
                  connected={a.retell}
                />
                {voice && (
                  <div>
                    <p>Retell voice sample · {voice.name}</p>
                    {voice.url ? (
                      <audio key={voice.url} aria-label={"Recorded sample of " + voice.name}
                        controls preload="none" src={voice.url} />
                    ) : <p>No recording available for this voice.</p>}
                  </div>
                )}
                <label>
                  Speaking speed · {p.speed.toFixed(2)}×
                  <input
                    type="range"
                    min=".8"
                    max="1.2"
                    step=".05"
                    value={p.speed}
                    onChange={(e) => edit({ speed: Number(e.target.value) })}
                  />
                </label>
                <label>
                  After the introduction, {p.agent || "your receptionist"} says
                  <input
                    value={p.greeting}
                    maxLength={350}
                    placeholder="How can I help?"
                    onChange={(e) => edit({ greeting: e.target.value })}
                  />
                </label>
                {saveButton(3)}
              </section>
            </>
          )}

          {page === 3 && process.env.NEXT_PUBLIC_SARA_SUBSCRIPTIONS==="yes" &&
            <Subscriptions key={a.email+clientFilter} owner={a.owner} initialSearch={clientFilter}/>}
          {page === 3 && (
            <PackagePreference owner={a.owner}>
              <Packages p={p} edit={edit} />
              <section className="sp-card sp-stack">
                <h2>Review your setup</h2>
                <p>
                  {p.business || "Business details pending"} ·{" "}
                  {p.businessPhone || "No business phone"}
                </p>
                <p>
                  {p.agent} · {p.gender} · {p.style} ·{" "}
                  {p.accent && p.accent !== "Any" ? p.accent : "Any accent"}
                </p>
                <p>Package preference · {p.plan || "Choose an option above"}</p>
                <div className="sp-row">
                  <button className="sp-link" onClick={() => move(2)}>
                    Back to voice studio
                  </button>
                  {p.plan && saveButton(0)}
                </div>
              </section>
            </PackagePreference>
          )}
          {page === 4 && (
            <>
              <section className="sp-card sp-stack">
                <h2>Appointment hours</h2>
                <label>
                  Business time zone
                  <select
                    value={p.zone}
                    onChange={(e) => edit({ zone: e.target.value })}
                  >
                    {Array.from(
                      new Set([p.zone, ...Intl.supportedValuesOf("timeZone")]),
                    ).map((zone) => (
                      <option key={zone}>{zone}</option>
                    ))}
                  </select>
                </label>
                <div className="sp-days" role="group" aria-label="Working days">
                  {days.map((day, i) => (
                    <button
                      key={day}
                      aria-pressed={p.days.includes(i)}
                      onClick={() =>
                        edit({
                          days: p.days.includes(i)
                            ? p.days.filter((d) => d !== i)
                            : [...p.days, i].sort(),
                        })
                      }
                    >
                      {day}
                    </button>
                  ))}
                </div>
                <div className="sp-grid">
                  {(["start", "end"] as const).map((k) => (
                    <label key={k}>
                      {k === "start" ? "Open" : "Close"}
                      <select
                        value={p[k]}
                        onChange={(e) => edit({ [k]: Number(e.target.value) })}
                      >
                        {Array.from(
                          { length: 24 },
                          (_, i) => i + (k === "end" ? 1 : 0),
                        ).map((n) => (
                          <option key={n} value={n}>
                            {hours(n)}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>
                <label>
                  Appointment length
                  <select
                    value={p.duration}
                    onChange={(e) =>
                      edit({ duration: Number(e.target.value) as 30 | 60 })
                    }
                  >
                    <option value={30}>30 minutes</option>
                    <option value={60}>60 minutes</option>
                  </select>
                </label>
                <label className="sp-check">
                  <input
                    type="checkbox"
                    checked={p.booking}
                    onChange={(e) => edit({ booking: e.target.checked })}
                  />
                  Allow confirmed phone appointments after syncing the agent
                </label>
                {saveButton()}
              </section>
              <section className="sp-card sp-stack">
                <h2>Google Calendar</h2>
                <p>
                  Connect your business account. Sara checks free time and
                  creates private appointments in its primary calendar. Google
                  requests permission to manage events on calendars you own.
                </p>
                {a.calendar ? (
                  <>
                    <button
                      className="sp-primary"
                      onClick={() => action("availability")}
                    >
                      Check availability
                    </button>
                    {slots.length > 0 && (
                      <Availability
                        slots={slots}
                        zone={p.zone}
                        duration={p.duration}
                      />
                    )}
                    <button
                      className="sp-link"
                      onClick={() => {
                        available([]);
                        action("disconnect");
                      }}
                    >
                      Disconnect from Sara
                    </button>
                  </>
                ) : a.googleReady ? (
                  <button
                    className="sp-primary"
                    onClick={() => action("google")}
                  >
                    Connect Google Calendar
                  </button>
                ) : (
                  <p>Waiting for agency Google registration.</p>
                )}
              </section>
            </>
          )}
          {page === 5 && (
            <>
              <section className="sp-card sp-stack">
                <h2>Retell AI</h2>
                <p className="sp-provider">
                  {a.retell ? "Voice library connected" : "Awaiting connection"}
                </p>
                {a.managedRetell ? <p>The agency manages this connection. Contact your team to change the linked agent.</p> : <>
                <p>
                  Use a dedicated Retell workspace for this business. Your key
                  is encrypted on the server. Sync applies your saved
                  instructions to your agent.
                </p>
                <form
                  className="sp-inline"
                  onSubmit={(e) => {
                    const data = form(e);
                    e.currentTarget.reset();
                    action("retell", data);
                  }}
                >
                  <label>
                    Retell API key
                    <input
                      name="key"
                      type="password"
                      autoComplete="off"
                      required
                      placeholder={
                        a.retell
                          ? "Connected · replace key"
                          : "Enter private key"
                      }
                    />
                  </label>
                  <button className="sp-soft">Load voices</button>
                </form>
                {a.retell && (
                  <>
                    <button className="sp-link" onClick={() => move(2)}>
                      Choose a voice
                    </button>
                    <button
                      className="sp-primary"
                      disabled={!a.profile.voice || dirty}
                      onClick={() => action("sync")}
                    >
                      {a.agent ? "Update agent" : "Create agent"}
                    </button>
                  </>
                )}
                </>}
              </section>
              <section className="sp-card sp-stack">
                <h2>Twilio phone line</h2>
                <p className="sp-provider">
                  {a.routeReady
                    ? "SIP route verified"
                    : a.numbers.length
                      ? "Number verified · SIP setup pending"
                      : "Awaiting number verification"}
                </p>
                <p>
                  Verify an existing voice number first. For activation, a
                  dedicated Twilio number needs an Elastic SIP trunk with an
                  incoming route to <code>sip:sip.retellai.com</code>. Keep
                  forwarding off while testing.{" "}
                  <a
                    href="https://docs.retellai.com/deploy/twilio"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Setup guide ↗
                  </a>
                </p>
                <p>
                  Verification reads your number and route. The Twilio token is
                  used once and never saved.
                </p>
                <form
                  className="sp-stack"
                  onSubmit={(e) => {
                    const data = form(e);
                    e.currentTarget.reset();
                    if (data.activate === "yes") {
                      if (
                        window.confirm(
                          "Link this phone line to Retell? Incoming calls may incur charges.",
                        )
                      )
                        action("activate", { ...data, acceptCharges: true });
                    } else action("twilio", data);
                  }}
                >
                  <label>
                    Account SID
                    <input
                      name="sid"
                      autoComplete="off"
                      required
                      placeholder="AC…"
                    />
                  </label>
                  <label>
                    Auth token
                    <input
                      type="password"
                      autoComplete="off"
                      name="token"
                      required
                    />
                  </label>
                  <label>
                    Twilio number with country code
                    <input
                      name="number"
                      type="tel"
                      placeholder="+64…"
                      required
                      defaultValue={a.numbers[0]}
                    />
                  </label>
                  {a.canActivate && a.synced && a.routeReady && !a.phone && (
                    <label className="sp-check">
                      <input type="checkbox" name="activate" value="yes" />
                      Activate incoming calls after verification. Usage charges
                      apply.
                    </label>
                  )}
                  <button className="sp-primary">Verify number</button>
                </form>
                {a.numbers.map((n) => (
                  <p key={n}>
                    Verified line · {n} ·{" "}
                    {a.routeReady ? "SIP verified" : "SIP setup pending"}
                  </p>
                ))}
                <p>
                  {a.phone
                    ? "Linked to " + a.phone
                    : a.canActivate
                      ? "Sync your agent and verify a SIP route to enable calling."
                      : "Real phone activation is locked. This portal will not purchase a number or start billable calls."}
                </p>
              </section>
            </>
          )}
          {page === 6 && process.env.NEXT_PUBLIC_SARA_CALL_SYNC==="yes" && a.managedRetell ?
            <CallHistory key={a.email}/> : page === 6 && (
            <section className="sp-card sp-stack">
              <h2>Recent calls</h2>
              <p>
                Up to 20 recent calls from your Retell agent. Sara keeps
                recordings and transcripts out of this dashboard.
              </p>
              {a.agent ? (
                <button className="sp-primary" onClick={() => run("calls")}>
                  Refresh calls
                </button>
              ) : (
                <button className="sp-soft" onClick={() => move(5)}>
                  Connect a phone agent
                </button>
              )}
              {calls?.length === 0 && <p>No calls yet.</p>}
              {calls?.map((c) => (
                <div className="sp-row" key={c.id}>
                  <p>
                    {c.start ? new Date(c.start).toLocaleString() : "Pending"}
                  </p>
                  <b>{c.status}</b>
                  <span>{c.seconds}s</span>
                </div>
              ))}
            </section>
          )}
          {page===9&&process.env.NEXT_PUBLIC_SARA_BILLING==="yes"&&<Billing key={a.email+clientFilter} owner={a.owner} initialSearch={clientFilter}/>}
          {page === 8 && a.owner && process.env.NEXT_PUBLIC_SARA_AGENCY_LEDGER === "yes" && (
            <AgencyLedger key={a.email+clientFilter} initialSearch={clientFilter}/>
          )}
          {page === 7 && a.owner && process.env.NEXT_PUBLIC_SARA_MANAGED_CLIENTS==="yes" && <ClientManager key={a.email} navigate={move}/>}
          {page === 7 && a.owner && process.env.NEXT_PUBLIC_SARA_MANAGED_CLIENTS!=="yes" && (
            <section className="sp-card sp-stack">
              <h2>Manage client access</h2>
              <p>
                Approve an email, then share the private link yourself. Each
                address opens its own workspace. Suspending access ends the
                session and blocks booking tools. Phone routing is managed
                separately.
              </p>
              <code>https://www.smartaiaoltions.com/portal</code>
              <form
                className="sp-inline"
                onSubmit={(e) => {
                  const data = form(e);
                  e.currentTarget.reset();
                  action("access", { ...data, enabled: true });
                }}
              >
                <label>
                  Client email
                  <input required type="email" name="email" />
                </label>
                <button className="sp-primary">Approve email</button>
              </form>
              {a.clients?.map((c) => (
                <div key={c.email} className="sp-row">
                  <p>{c.email}</p>
                  <button
                    className="sp-soft"
                    onClick={() =>
                      action("access", { email: c.email, enabled: !c.enabled })
                    }
                  >
                    {c.enabled ? "Suspend" : "Restore"}
                  </button>
                </div>
              ))}
            </section>
          )}
        </fieldset>
        <footer>
          <a href="mailto:smrtaisolutions@gmail.com">Get help</a> · Smart AI
          Solutions
        </footer>
      </div>
    </div>
  );
}

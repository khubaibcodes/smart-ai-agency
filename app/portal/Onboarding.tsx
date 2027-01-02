import { CheckCircle2, Circle } from "lucide-react";
import { SARA_OFFER_LINE, SARA_PLANS } from "@/lib/constants/pricing";
import { accents, type Profile, type Voice } from "@/lib/portal/profile";

const agents = [
  ["Sara", "female", "Friendly"],
  ["Olivia", "female", "Professional"],
  ["Emma", "female", "Relaxed"],
  ["James", "male", "Professional"],
  ["Noah", "male", "Relaxed"],
  ["Daniel", "male", "Friendly"],
] as const;
/** Saved under the short keys; the names and prices come from the price list. */
const packages = (["Starter", "Growth", "Pro"] as const).map(
  (key, i) => [key, SARA_PLANS[i]] as const,
);
type Props = { p: Profile; edit: (changes: Partial<Profile>) => void };

export function Agents({ p, edit }: Props) {
  return (
    <section className="sp-card sp-stack">
      <h2>Choose a starting voice</h2>
      <p>
        Pick a receptionist to set the name, voice gender and style. You can
        change each detail below.
      </p>
      <div
        className="sp-options"
        role="group"
        aria-label="Receptionist presets"
      >
        {agents.map(([agent, gender, style]) => {
          const selected =
            p.agent === agent && p.gender === gender && p.style === style;
          return (
            <button
              key={agent}
              className="sp-option sp-person"
              aria-pressed={selected}
              onClick={() =>
                edit({
                  agent,
                  gender,
                  style,
                  voice: gender === p.gender ? p.voice : "",
                })
              }
            >
              <span className="sp-avatar" aria-hidden="true">
                {agent[0]}
              </span>
              <strong>{agent}</strong>
              <span>
                {gender === "female" ? "Female" : "Male"} · {style}
              </span>
              {selected && <CheckCircle2 size={18} />}
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function AccentPicker({
  p,
  edit,
  voices,
  connected,
}: Props & { voices: Voice[]; connected: boolean }) {
  const accent = p.accent || "Any";
  const matches = voices.filter(
    (v) =>
      v.gender === p.gender &&
      (accent === "Any" ||
        v.accent.trim().toLowerCase() === accent.toLowerCase()),
  );
  return (
    <>
      <label>
        Preferred accent
        <select
          value={accent}
          onChange={(e) =>
            edit({ accent: e.target.value as Profile["accent"], voice: "" })
          }
        >
          {Object.keys(accents).map((key) => (
            <option value={key} key={key}>
              {key === "Any" ? "Any English accent" : key}
            </option>
          ))}
        </select>
      </label>
      {connected ? (
        matches.length ? (
          <label>
            Phone voice
            <select
              value={p.voice}
              onChange={(e) => edit({ voice: e.target.value })}
            >
              <option value="">Choose a voice</option>
              {matches.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                  {v.accent && " · " + v.accent}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <p>
            No matching phone voices. Try another accent or gender, or keep your
            preference for later.
          </p>
        )
      ) : (
        <p>
          Save your preferences now. You can choose a specific phone voice once
          the voice library is connected.
        </p>
      )}
    </>
  );
}

export function Packages({ p, edit }: Props) {
  return (
    <section className="sp-card sp-stack">
      <h2>How many calls do you expect?</h2>
      <p>
        Choose a starting point for your quote. These are monthly prices in US
        dollars with {SARA_OFFER_LINE}. We’ll confirm your setup price and any
        taxes in writing.
      </p>
      <div
        className="sp-options sp-plans"
        role="group"
        aria-label="Package preference"
      >
        {packages.map(([plan, { name, who, minutes, price }]) => {
          const selected = p.plan === plan;
          return (
            <button
              className="sp-option"
              key={plan}
              aria-pressed={selected}
              onClick={() => edit({ plan })}
            >
              <strong>{name}</strong>
              {selected ? <CheckCircle2 size={20} /> : <Circle size={20} />}
              <span>
                <b>{price.monthlyNow}</b> a month
              </span>
              <strong>{minutes.toLocaleString("en-US")} minutes</strong>
              <span>{who}</span>
            </button>
          );
        })}
      </div>
      <button
        className="sp-choice"
        aria-pressed={p.plan === "Undecided"}
        onClick={() => edit({ plan: "Undecided" })}
      >
        Help me choose later
      </button>
      <p>
        Saving a preference does not start a subscription, charge you or
        activate calls.
      </p>
    </section>
  );
}

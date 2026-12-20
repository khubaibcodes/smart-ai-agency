"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { ArrowRight, AudioLines, MailCheck, ShieldCheck } from "lucide-react";
import { greeting, permission, requestCopy, scenes } from "@/lib/sara-demo";
import "./try-sara.css";

export default function TrySara() {
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState<keyof typeof scenes>("Hair salon");
  const [status, setStatus] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const website = String(data.get("website")).trim();
    setBusy(true);
    setStatus("");
    try {
      const res = await fetch("/api/sara", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          business: name,
          industry,
          website:
            website && !/^https?:\/\//i.test(website)
              ? "https://" + website
              : website,
          email: data.get("email"),
          marketing: data.has("marketing"),
          fax: data.get("fax"),
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        }),
      });
      if (res.ok) setSent(true);
      else
        setStatus(
          res.status === 400
            ? "Check your email, website and business name. Use letters, numbers and simple punctuation."
            : res.status === 429
              ? "Too many attempts. Please try again in an hour."
              : "We couldn’t save your request. Please try again later.",
        );
    } catch {
      setStatus("Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section id="try-sara" className="try-sara" aria-labelledby="try-title">
      <div className="container-site">
        <div className="try-shell">
          <div className="try-stage">
            <span className="try-tag">
              <AudioLines size={16} /> Live script preview
            </span>
            <h2 id="try-title">
              Try Sara for <br />
              Your Business
            </h2>
            <p>
              Enter your business name and choose an industry to preview your
              greeting.
            </p>
            <div className="try-visual">
              <Image
                src="/sara/orb.webp"
                width={180}
                height={180}
                alt=""
                unoptimized
              />
              <div className="try-note">
                <small>Sara · {industry}</small>
                <p>“{greeting(name.trim(), industry)}”</p>
              </div>
            </div>
          </div>
          <div className="try-panel">
            {sent ? (
              <div role="status">
                <MailCheck size={46} color="#174de3" />
                <h3>Check your inbox</h3>
                <p>
                  Look for “Confirm your Sara demo from Smart AI Solutions” from
                  smrtaisolutions@gmail.com. Check Spam if you don’t see it.
                  The link expires in 48 hours. We limit requests to one per address
                  per day and respect previous opt-outs.
                </p>
                <a href="#create-receptionist">Try the voice demo now →</a>
              </div>
            ) : (
              <form onSubmit={submit}>
                <h3>Get your free demo</h3>
                <p>
                  Receive a custom call script and a link to try Sara’s voice.
                </p>
                <label>
                  Business name
                  <input
                    required
                    minLength={2}
                    maxLength={80}
                    autoComplete="organization"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Willow & Co"
                  />
                </label>
                <label>
                  Industry
                  <select
                    value={industry}
                    onChange={(e) =>
                      setIndustry(e.target.value as keyof typeof scenes)
                    }
                  >
                    {Object.keys(scenes).map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Work email
                  <input
                    required
                    type="email"
                    maxLength={200}
                    autoComplete="email"
                    name="email"
                    placeholder="you@company.com"
                  />
                </label>
                <label>
                  Business website <span>(optional)</span>
                  <input
                    name="website"
                    inputMode="url"
                    maxLength={190}
                    autoComplete="url"
                    placeholder="company.com"
                  />
                </label>
                <input hidden name="fax" tabIndex={-1} autoComplete="off" />
                <label className="try-check">
                  <input type="checkbox" name="marketing" />
                  {permission}
                </label>
                <p>{requestCopy}</p>
                {status && <p role="alert">{status}</p>}
                <button disabled={busy}>
                  {busy ? "Saving…" : "Send confirmation link"}{" "}
                  <ArrowRight size={18} />
                </button>
                <div className="try-foot">
                  <ShieldCheck size={16} /> Marketing is optional.{" "}
                  <a href="/privacy">Privacy policy</a>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

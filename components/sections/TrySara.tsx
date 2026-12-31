"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AGENCY } from "@/lib/constants/agency";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, AudioLines, MailCheck, ShieldCheck } from "lucide-react";
import { sourceChannel } from "@/lib/growth";
import pages from "@/lib/industries.json";
import LiveConversation from "./LiveConversation";
import {
  industryGreeting,
  permission,
  requestCopy,
  scenes,
} from "@/lib/sara-demo";
import { pickVoice, withVoices } from "@/lib/sara-voice";
import "./try-sara.css";

export default function TrySara({ landing }: { landing?: string }) {
  const page = pages.find((p) => p.slug === landing);
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState<keyof typeof scenes>(
    (page?.scene as keyof typeof scenes) || "Hair salon",
  );
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const link = new URLSearchParams(location.hash.slice(1));
      const business = link.get("demo");
      if (!business || !/^[\p{L}\p{M}\p{N} &'’(),+\-]{2,80}$/u.test(business))
        return;
      setName(business);
      const choice = link.get("scene");
      if (!landing && choice && Object.hasOwn(scenes, choice))
        setIndustry(choice as keyof typeof scenes);
      history.replaceState(
        history.state,
        "",
        location.pathname + location.search + "#try-sara",
      );
      document.getElementById("try-sara")?.scrollIntoView({ block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [landing]);
  const sample = industryGreeting(name.trim(), industry, landing);
  const [reading, setReading] = useState(false);
  const [voiceError, setVoiceError] = useState(false);
  const voice = useRef<SpeechSynthesisUtterance | null>(null);
  useEffect(() => {
    return () => {
      if (voice.current) {
        voice.current = null;
        window.speechSynthesis?.cancel();
      }
    };
  }, []);
  function preview() {
    setVoiceError(false);
    if (!window.speechSynthesis) {
      setVoiceError(true);
      return;
    }
    if (reading) {
      voice.current = null;
      window.speechSynthesis.cancel();
      setReading(false);
      return;
    }
    document.querySelector<HTMLAudioElement>("#sample-call audio")?.pause();
    const line = new SpeechSynthesisUtterance(sample);
    line.lang = "en-AU";
    voice.current = line;
    line.onend = () => {
      if (voice.current === line) {
        voice.current = null;
        setReading(false);
      }
    };
    line.onerror = (event) => {
      if (voice.current === line) {
        voice.current = null;
        setReading(false);
        // Playing the sample call cancels the greeting. That isn't a fault.
        setVoiceError(!["canceled", "interrupted"].includes(event.error));
      }
    };
    setReading(true);
    withVoices((voices) => {
      // Stopped while the voices were loading.
      if (voice.current !== line) return;
      // Voices on the device only: the business name stays with the visitor.
      line.voice = pickVoice(
        voices.filter((v) => v.localService),
        "female",
        line.lang,
      );
      if (voices.length && !line.voice) {
        voice.current = null;
        setReading(false);
        setVoiceError(true);
        return;
      }
      window.speechSynthesis.speak(line);
    });
  }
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
          plan: "sara-2",
          priority: data.get("priority"),
          landing,
          channel: sourceChannel(),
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
              <AudioLines size={16} /> Live AI demo
            </span>
            <h2 id="try-title">
              Try Sara for your business
            </h2>
            <p>
              {page
                ? "Enter your business name to personalise Sara’s greeting."
                : "Enter your business name and choose an industry to preview your greeting."}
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
                <p>“{sample}”</p>
              </div>
            </div>
            <LiveConversation
              key={industry + name}
              greeting={sample}
              profile={{
                name: name.trim() || industry,
                description: page?.description || industry,
                services: [industry, page?.request || scenes[industry]],
                hours: [],
              }}
              suggestion={
                page
                  ? "I need " + page.request + ". Can you help?"
                  : "Could I arrange a visit next week?"
              }
            />
          </div>
          <div className="try-panel">
            {sent ? (
              <div role="status">
                <MailCheck size={46} color="#174de3" />
                <h3>Check your inbox</h3>
                <p>
                  Look for “Confirm your Sara demo from Smart AI Solutions” from
                  {AGENCY.email}. Check Spam if you don’t see it. The link
                  expires in 48 hours. We limit requests to one per address per
                  day and respect previous opt-outs.
                </p>
                <a href={page ? "#sample-call" : "#create-receptionist"}>
                  Try the voice demo now →
                </a>
              </div>
            ) : (
              <form onSubmit={submit}>
                <h3>Get a free call summary</h3>
                <p>
                  See how Sara would greet a caller and what your team would receive.
                </p>
                <label>
                  Business name
                  <input
                    required
                    minLength={2}
                    maxLength={80}
                    autoComplete="organization"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (reading) preview();
                    }}
                    placeholder="Willow & Co"
                  />
                </label>
                {page && (
                  <div className="try-preview">
                    <p>“{sample}”</p>
                    <button type="button" onClick={preview}>
                      <AudioLines size={16} />
                      {reading ? "Stop preview" : "Hear my greeting"}
                    </button>
                    <p>
                      {voiceError
                        ? "This device has no voice for Sara. Read your greeting above or play the sample call."
                        : "Preview uses your device’s voice. The recorded sample uses Sara’s voice."}
                    </p>
                  </div>
                )}
                {!page && (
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
                )}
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
                <label className="try-goal">
                  What would you like to improve?
                  <select name="priority" defaultValue="missed">
                    <option value="missed">Recover more missed calls</option>
                    <option value="booking">Handle booking requests</option>
                    <option value="handover">Give staff clearer notes</option>
                  </select>
                </label>
                <label className="try-check">
                  <input type="checkbox" name="marketing" />
                  <span>{permission}</span>
                </label>
                <p>{requestCopy}</p>
                {status && <p role="alert">{status}</p>}
                <button disabled={busy}>
                  {busy ? "Saving…" : "Send confirmation link"}{" "}
                  <ArrowRight size={18} />
                </button>
                <div className="try-foot">
                  <ShieldCheck size={16} /> Marketing is optional.{" "}
                  <Link href="/privacy">Privacy policy</Link>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

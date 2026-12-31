"use client";
import { useState, useRef, useEffect } from "react";
import { Mic, Volume2 } from "lucide-react";
import type {
  BusinessProfile,
  ReceptionistVoice,
} from "@/lib/receptionist/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { pickVoice, withVoices } from "@/lib/sara-voice";

type Turn = { role: "user" | "agent"; text: string };
type Props = {
  profile: Pick<BusinessProfile, "name" | "description" | "services" | "hours">;
  agentName?: string;
  voice?: ReceptionistVoice;
  locale?: string;
  speed?: number;
  greeting?: string;
  suggestion?: string;
};
export default function LiveConversation({
  profile,
  agentName = "Sara",
  voice = "female",
  locale,
  speed = 1,
  greeting,
  suggestion,
}: Props) {
  const [turns, show] = useState<Turn[]>([]);
  const [busy, wait] = useState(false);
  const [listening, listen] = useState(false);
  const [error, warn] = useState("");
  const mic = useRef<SpeechRecognition | null>(null);
  const request = useRef<AbortController | null>(null);
  const log = useRef<HTMLDivElement>(null);
  const muted = useRef(false);
  const reading = useRef<SpeechSynthesisUtterance | null>(null);
  const [silent, mute] = useState(false);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [turns, busy]);
  function stop() {
    request.current?.abort();
    if (mic.current) {
      mic.current.onresult = null;
      mic.current.onerror = null;
      mic.current.stop();
      mic.current = null;
    }
    reading.current = null;
    window.speechSynthesis?.cancel();
  }
  useEffect(() => () => stop(), []);
  function speak(text: string) {
    if (muted.current || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const line = new SpeechSynthesisUtterance(text);
    line.lang = locale || "en-US";
    line.rate = speed;
    reading.current = line;
    withVoices((voices) => {
      // Muted, stopped or replaced while the voices were loading.
      if (reading.current !== line) return;
      line.voice = pickVoice(voices, voice, line.lang);
      if (voices.length && !line.voice)
        warn(`This device has no ${voice} voice for ${agentName}. Read the reply above.`);
      else window.speechSynthesis.speak(line);
    });
  }
  function hush() {
    reading.current = null;
    window.speechSynthesis?.cancel();
  }
  async function ask(text: string) {
    if (!text || busy) return;
    hush();
    const controller = new AbortController();
    request.current = controller;
    wait(true);
    warn("");
    const next: Turn[] = [...turns, { role: "user", text }];
    show(next);
    try {
      const r = await fetch("/api/receptionist/chat", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: {
            name: profile.name.slice(0, 180),
            description: profile.description.slice(0, 500),
            services: profile.services.slice(0, 6).map((s) => s.slice(0, 250)),
            hours: profile.hours.slice(0, 3).map((s) => s.slice(0, 250)),
          },
          agentName,
          history: turns.slice(-6),
          message: text,
        }),
      });
      const result = await r.json();
      if (controller.signal.aborted) return;
      if (!r.ok || !result.reply) {
        warn(result.error || "Please try again.");
        return;
      }
      show([...next, { role: "agent", text: result.reply }]);
      speak(result.reply);
    } catch {
      if (!controller.signal.aborted)
        warn("Connection interrupted. Please try again.");
    } finally {
      if (!controller.signal.aborted) wait(false);
    }
  }
  function record() {
    if (listening) {
      mic.current?.stop();
      return;
    }
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Speech)
      return warn("Voice input is unavailable here. Type your question below.");
    hush();
    warn("");
    try {
      const session = new Speech();
      mic.current = session;
      session.lang = locale || "en-US";
      session.onresult = (e) => void ask(e.results[0][0].transcript.trim());
      session.onend = () => listen(false);
      session.onerror = () =>
        warn("Couldn’t hear you. Check microphone permissions or type below.");
      session.start();
      listen(true);
    } catch {
      listen(false);
      warn("Microphone unavailable. Type below.");
    }
  }
  if (!turns.length)
    return (
      <button
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-full border bg-white p-3 font-semibold text-blue-700 shadow-lg"
        onClick={(e) => {
          const text =
            greeting ||
            "Hello, this is " +
              agentName +
              " at " +
              profile.name +
              ". How can I help?";
          show([{ role: "agent", text }]);
          speak(text);
          const parent = e.currentTarget.parentElement;
          requestAnimationFrame(() =>
            parent
              ?.querySelector("[data-live]")
              ?.scrollIntoView({ block: "nearest" }),
          );
        }}
      >
        <Mic size={18} />
        {greeting
          ? "Talk to " + agentName + " live"
          : "Talk with your receptionist"}
      </button>
    );
  return (
    <div
      data-live
      className="mt-5 space-y-3 rounded-2xl bg-white p-4 text-left text-sm text-slate-950 shadow-lg"
    >
      <div className="flex flex-wrap justify-between gap-2 font-semibold text-blue-700">
        <button
          onClick={() => {
            muted.current = !silent;
            mute(!silent);
            hush();
          }}
        >
          {silent ? "Unmute" : "Mute"}
        </button>
        <button
          disabled={busy || listening || silent}
          className="flex items-center gap-1"
          onClick={() =>
            speak([...turns].reverse().find((t) => t.role === "agent")!.text)
          }
        >
          <Volume2 size={15} />
          Replay
        </button>
        <button
          onClick={() => {
            stop();
            show([]);
            warn("");
            listen(false);
            wait(false);
          }}
        >
          End chat
        </button>
      </div>
      <div
        ref={log}
        role="log"
        className="max-h-60 space-y-2 overflow-auto [overflow-wrap:anywhere]"
      >
        {turns.map((t, i) => (
          <div
            key={i}
            className={t.role === "agent" ? "rounded-xl bg-blue-50 p-3" : "p-2"}
          >
            <b>{t.role === "agent" ? agentName : "You"}</b> · {t.text}
          </div>
        ))}
        {busy && "Thinking…"}
      </div>
      <p className="text-xs text-slate-600">
        AI practice call. Use fictional details. No real bookings. Voice may use
        your browser’s speech service.
      </p>
      {error && <p role="alert">{error}</p>}
      {suggestion && turns.length === 1 && (
        <button
          disabled={listening}
          className="text-left font-medium text-blue-700"
          onClick={() => ask(suggestion)}
        >
          Try “{suggestion}”
        </button>
      )}
      <form
        className="space-y-2"
        onSubmit={(e) => {
          e.preventDefault();
          const f = e.currentTarget;
          void ask(String(new FormData(f).get("typed")).trim());
          f.reset();
        }}
      >
        <Input
          name="typed"
          aria-label="Your question"
          placeholder="Type your question…"
          maxLength={650}
          disabled={busy || listening}
        />
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            disabled={busy}
            onClick={record}
            variant="outline"
          >
            <Mic size={16} />
            {listening ? "Listening…" : "Speak"}
          </Button>
          <Button type="submit" disabled={busy || listening}>
            Send
          </Button>
        </div>
      </form>
    </div>
  );
}

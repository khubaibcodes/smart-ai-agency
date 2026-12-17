"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Mic, MicOff, Sparkles, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type {
  BusinessProfile,
  ReceptionistVoice,
} from "@/lib/receptionist/types";

type Phase = "url" | "analyzing" | "customize" | "ready" | "talking";

const ANALYZE_STEPS = [
  "Analyzing homepage…",
  "Finding services…",
  "Detecting business hours…",
  "Building your AI receptionist…",
] as const;

type ChatTurn = { role: "user" | "agent"; text: string };

export default function CreateYourReceptionist() {
  const [phase, setPhase] = useState<Phase>("url");
  const [url, setUrl] = useState("");
  const [stepIndex, setStepIndex] = useState(0);
  const [error, setError] = useState("");
  const [agentName, setAgentName] = useState("Sara");
  const [voice, setVoice] = useState<ReceptionistVoice>("female");
  const [profile, setProfile] = useState<BusinessProfile | null>(null);
  const [systemPrompt, setSystemPrompt] = useState("");
  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      window.speechSynthesis?.cancel();
    };
  }, []);

  const speak = useCallback((text: string, preferred: ReceptionistVoice) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const pick =
      voices.find((v) =>
        preferred === "female"
          ? /female|zira|samantha|jenny|susan|karen/i.test(v.name)
          : /male|david|mark|guy|daniel|fred/i.test(v.name),
      ) || voices.find((v) => v.lang.startsWith("en"));
    if (pick) utter.voice = pick;
    utter.rate = 1.05;
    window.speechSynthesis.speak(utter);
  }, []);

  const runAnalyze = async () => {
    setError("");
    setPhase("analyzing");
    setStepIndex(0);

    const timers = ANALYZE_STEPS.map((_, i) =>
      window.setTimeout(() => setStepIndex(i), i * 700),
    );

    try {
      const res = await fetch("/api/receptionist/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, agentName, voice }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analyze failed");

      setProfile(data.profile);
      setSystemPrompt(data.systemPrompt);
      setAgentName(data.agentName);
      setVoice(data.voice);
      setPhase("customize");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analyze failed");
      setPhase("url");
    } finally {
      timers.forEach(clearTimeout);
    }
  };

  const rebuildPrompt = async () => {
    if (!url) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/receptionist/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, agentName, voice }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Couldn’t rebuild prompt");
      setProfile(data.profile);
      setSystemPrompt(data.systemPrompt);
      setPhase("ready");
      setTurns([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Rebuild failed");
    } finally {
      setBusy(false);
    }
  };

  const sendMessage = async (message: string) => {
    if (!profile || !message.trim()) return;
    setBusy(true);
    setTurns((prev) => [...prev, { role: "user", text: message }]);
    try {
      const res = await fetch("/api/receptionist/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          agentName,
          systemPrompt,
          profile,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Chat failed");
      const reply = data.reply as string;
      setTurns((prev) => [...prev, { role: "agent", text: reply }]);
      speak(reply, voice);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Chat failed");
    } finally {
      setBusy(false);
    }
  };

  const startTalking = () => {
    setPhase("talking");
    setError("");
    const greeting = `Hi, thanks for calling ${profile?.name || "us"}. This is ${agentName}, your AI receptionist. How can I help today?`;
    setTurns([{ role: "agent", text: greeting }]);
    speak(greeting, voice);
  };

  const toggleListen = () => {
    const SpeechRecognitionCtor =
      typeof window !== "undefined"
        ? window.SpeechRecognition || window.webkitSpeechRecognition
        : undefined;

    if (!SpeechRecognitionCtor) {
      setError("Voice input isn’t supported in this browser. Type a message below instead.");
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognitionCtor();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) void sendMessage(transcript);
    };
    recognition.onerror = () => {
      setListening(false);
      setError("Microphone error — try typing instead.");
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  return (
    <section
      id="create-receptionist"
      className="scroll-mt-[var(--navbar-h)] bg-white py-16 md:py-24"
      aria-labelledby="create-receptionist-heading"
    >
      <div className="container-site max-w-3xl">
        <p className="text-center mono-label">Interactive demo</p>
        <h2
          id="create-receptionist-heading"
          className="mx-auto mt-3 max-w-xl text-center text-2xl font-bold tracking-[-0.03em] md:text-3xl"
        >
          Create your AI receptionist
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-center text-sm text-muted-foreground">
          Paste your website. We’ll draft a custom AI voice receptionist you can talk to —
          free demo stack for development.
        </p>

        <div className="panel depth-card mt-8 overflow-hidden bg-card p-5 sm:p-7">
          {phase === "url" || phase === "analyzing" ? (
            <div className="space-y-4">
              <label className="block text-sm font-medium" htmlFor="biz-url">
                Business website URL
              </label>
              <Input
                id="biz-url"
                type="url"
                inputMode="url"
                placeholder="https://yourbusiness.com"
                value={url}
                disabled={phase === "analyzing"}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && url.trim()) void runAnalyze();
                }}
              />
              <Button
                type="button"
                size="lg"
                className="w-full rounded-full sm:w-auto"
                disabled={!url.trim() || phase === "analyzing"}
                onClick={() => void runAnalyze()}
              >
                {phase === "analyzing" ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Building…
                  </>
                ) : (
                  <>
                    <Sparkles className="size-4" />
                    Build my receptionist
                  </>
                )}
              </Button>

              {phase === "analyzing" ? (
                <ul className="mt-4 space-y-2" aria-live="polite">
                  {ANALYZE_STEPS.map((label, i) => (
                    <li
                      key={label}
                      className={cn(
                        "flex items-center gap-2 text-sm",
                        i <= stepIndex ? "text-[var(--brand-text)]" : "text-brand-dim",
                      )}
                    >
                      <span
                        className={cn(
                          "size-2 rounded-full",
                          i < stepIndex
                            ? "bg-brand-primary"
                            : i === stepIndex
                              ? "animate-pulse bg-brand-primary"
                              : "bg-muted",
                        )}
                      />
                      {label}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}

          {phase === "customize" && profile ? (
            <div className="space-y-5">
              <div className="rounded-xl border border-[var(--hairline)] bg-muted/50 p-4">
                <p className="mono-label">Detected</p>
                <p className="mt-1 text-lg font-semibold">{profile.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">{profile.description}</p>
                {profile.services.length ? (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {profile.services.slice(0, 5).map((s) => (
                      <li
                        key={s}
                        className="rounded-full bg-brand-primary px-3 py-1 text-xs font-semibold text-white"
                      >
                        {s}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium" htmlFor="agent-name">
                    Receptionist name
                  </label>
                  <Input
                    id="agent-name"
                    value={agentName}
                    onChange={(e) => setAgentName(e.target.value)}
                    maxLength={40}
                  />
                </div>
                <div>
                  <p className="mb-1.5 text-sm font-medium">Voice</p>
                  <div className="flex gap-2">
                    {(["female", "male"] as const).map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setVoice(option)}
                        className={cn(
                          "inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg border text-sm font-medium capitalize",
                          voice === option
                            ? "border-brand-primary/40 bg-brand-primary/10 text-brand-primary"
                            : "border-border text-brand-muted",
                        )}
                      >
                        <UserRound className="size-4" />
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <Button
                type="button"
                size="lg"
                className="w-full rounded-full"
                disabled={busy || !agentName.trim()}
                onClick={() => void rebuildPrompt()}
              >
                {busy ? <Loader2 className="size-4 animate-spin" /> : null}
                Generate receptionist
              </Button>
            </div>
          ) : null}

          {phase === "ready" || phase === "talking" ? (
            <div className="space-y-5">
              <div className="rounded-xl border border-brand-primary/20 bg-brand-primary/[0.06] p-4">
                <p className="text-sm font-semibold">
                  {agentName} · {voice} voice · {profile?.name}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Custom system prompt ready from your site data.
                </p>
              </div>

              {phase === "ready" ? (
                <Button
                  type="button"
                  size="lg"
                  className="w-full rounded-full"
                  onClick={startTalking}
                >
                  <Mic className="size-4" />
                  Talk with your receptionist
                </Button>
              ) : (
                <>
                  <div
                    className="max-h-56 space-y-2 overflow-y-auto rounded-xl border border-[var(--hairline)] bg-muted/40 p-3"
                    aria-live="polite"
                  >
                    {turns.map((turn, i) => (
                      <p
                        key={`${turn.role}-${i}`}
                        className={cn(
                          "rounded-lg px-3 py-2 text-sm",
                          turn.role === "agent"
                            ? "bg-card text-[var(--brand-text)]"
                            : "bg-brand-primary/10 text-[var(--brand-text)]",
                        )}
                      >
                        <span className="mono-label mr-2">
                          {turn.role === "agent" ? agentName : "You"}
                        </span>
                        {turn.text}
                      </p>
                    ))}
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Button
                      type="button"
                      variant={listening ? "secondary" : "outline"}
                      className="rounded-full"
                      disabled={busy}
                      onClick={toggleListen}
                    >
                      {listening ? <MicOff className="size-4" /> : <Mic className="size-4" />}
                      {listening ? "Listening…" : "Speak"}
                    </Button>
                    <form
                      className="flex min-w-0 flex-1 gap-2"
                      onSubmit={(e) => {
                        e.preventDefault();
                        const form = e.currentTarget;
                        const input = form.elements.namedItem("typed") as HTMLInputElement;
                        const value = input.value.trim();
                        if (!value) return;
                        input.value = "";
                        void sendMessage(value);
                      }}
                    >
                      <Input name="typed" placeholder="Or type a question…" disabled={busy} />
                      <Button type="submit" className="rounded-full" disabled={busy}>
                        Send
                      </Button>
                    </form>
                  </div>
                </>
              )}

              <details className="rounded-lg border border-[var(--hairline)] bg-muted/30 p-3 text-xs text-muted-foreground">
                <summary className="cursor-pointer font-medium text-[var(--brand-text)]">
                  View generated system prompt
                </summary>
                <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap font-mono text-[11px] leading-relaxed">
                  {systemPrompt}
                </pre>
              </details>
            </div>
          ) : null}

          {error ? (
            <p className="mt-4 text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : null}

          <p className="mt-6 text-center text-xs text-brand-dim">
            Demo only — full setup available after a call.
          </p>
        </div>
      </div>
    </section>
  );
}

declare global {
  interface Window {
    webkitSpeechRecognition?: typeof SpeechRecognition;
  }
}

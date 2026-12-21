"use client";

import { useState } from "react";
import { Loader2, Sparkles, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type {
  BusinessProfile,
  ReceptionistVoice,
} from "@/lib/receptionist/types";

type Phase = "url" | "analyzing" | "customize" | "ready";

const ANALYZE_STEPS = [
  "Analyzing homepage…",
  "Finding services…",
  "Detecting business hours…",
  "Building your AI receptionist…",
] as const;

import LiveConversation from "./LiveConversation";

export default function CreateYourReceptionist() {
  const [phase, setPhase] = useState<Phase>("url");
  const [url, setUrl] = useState("");
  const [stepIndex, setStepIndex] = useState(0);
  const [error, setError] = useState("");
  const [agentName, setAgentName] = useState("Sara");
  const [voice, setVoice] = useState<ReceptionistVoice>("female");
  const [profile, setProfile] = useState<BusinessProfile | null>(null);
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
          Enter your website to try a voice receptionist tailored to your
          services and hours.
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
                        i <= stepIndex
                          ? "text-[var(--brand-text)]"
                          : "text-brand-dim",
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
                <p className="mt-1 text-sm text-muted-foreground">
                  {profile.description}
                </p>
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
                  <label
                    className="mb-1.5 block text-sm font-medium"
                    htmlFor="agent-name"
                  >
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
                disabled={!agentName.trim() || agentName.trim().length > 40}
                onClick={() => setPhase("ready")}
              >
                Generate receptionist
              </Button>
            </div>
          ) : null}

          {phase === "ready" && profile && (
            <>
              <LiveConversation
                profile={profile}
                agentName={agentName.trim()}
                voice={voice}
              />
              <button
                className="mt-5 underline"
                onClick={() => setPhase("customize")}
              >
                Edit receptionist
              </button>
            </>
          )}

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

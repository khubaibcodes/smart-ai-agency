"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Phone, PhoneOff, RotateCcw, User, X } from "lucide-react";
import {
  SARA_BUSINESS_DEMOS,
  SARA_DEMO_META,
  type SaraBusinessDemo,
} from "@/lib/constants/saraDemo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Phase = "idle" | "calling" | "in-progress" | "ended";

/**
 * Talk to Sara — plays a real multi-speaker MP3 booking call for Dental, Gym,
 * or HVAC, then shows a confirmation modal when the audio ends.
 */
export default function TalkToSara({ className }: { className?: string }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [demoId, setDemoId] = useState(SARA_BUSINESS_DEMOS[0].id);
  const [phase, setPhase] = useState<Phase>("idle");
  const [activeTurn, setActiveTurn] = useState<number>(-1);
  const [progress, setProgress] = useState(0);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");

  const demo =
    SARA_BUSINESS_DEMOS.find((item) => item.id === demoId) ?? SARA_BUSINESS_DEMOS[0];

  const cleanupAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    audio.onended = null;
    audio.ontimeupdate = null;
    audio.onerror = null;
  }, []);

  useEffect(() => () => cleanupAudio(), [cleanupAudio]);

  const hangUp = useCallback(() => {
    cleanupAudio();
    setPhase("idle");
    setActiveTurn(-1);
    setProgress(0);
    setError("");
  }, [cleanupAudio]);

  const selectBusiness = useCallback(
    (next: SaraBusinessDemo) => {
      if (next.id === demoId) return;
      cleanupAudio();
      setDemoId(next.id);
      setPhase("idle");
      setActiveTurn(-1);
      setProgress(0);
      setShowConfirm(false);
      setError("");
    },
    [cleanupAudio, demoId],
  );

  const startCall = useCallback(async () => {
    setError("");
    setShowConfirm(false);
    setActiveTurn(-1);
    setProgress(0);
    cleanupAudio();

    const audio = new Audio(demo.audioSrc);
    audio.preload = "auto";
    audioRef.current = audio;

    setPhase("calling");

    audio.ontimeupdate = () => {
      if (!audio.duration || Number.isNaN(audio.duration)) return;
      setProgress(audio.currentTime / audio.duration);
      const t = audio.currentTime;
      let idx = 0;
      for (let i = 0; i < demo.turns.length; i++) {
        if (t >= demo.turns[i].at) idx = i;
      }
      setActiveTurn(idx);
    };

    audio.onended = () => {
      setPhase("ended");
      setActiveTurn(-1);
      setProgress(1);
      setShowConfirm(true);
    };

    audio.onerror = () => {
      setError("Couldn't play the demo audio. Please try again.");
      setPhase("idle");
    };

    try {
      await audio.play();
      setPhase("in-progress");
    } catch {
      setError("Tap again to allow audio playback.");
      setPhase("idle");
    }
  }, [cleanupAudio, demo]);

  const buttonLabel =
    phase === "calling"
      ? SARA_DEMO_META.button.calling
      : phase === "in-progress"
        ? SARA_DEMO_META.button.inProgress
        : phase === "ended"
          ? SARA_DEMO_META.button.ended
          : SARA_DEMO_META.button.idle;

  const busy = phase === "calling" || phase === "in-progress";

  return (
    <section
      id="talk-to-sara"
      className={cn(
        "scroll-mt-[var(--navbar-h)] bg-[linear-gradient(180deg,#FFFFFF_0%,#F3F7FF_55%,#FFFFFF_100%)] py-16 md:py-24",
        className,
      )}
    >
      <div className="container-site">
        <div className="mx-auto max-w-xl text-center">
          <p className="mono-label">Live demo</p>
          <h2 className="mt-3 text-3xl font-bold tracking-[-0.03em] md:text-4xl">
            Talk to <span className="gradient-text">Sara</span>
          </h2>
          <p className="mt-3 text-sm text-muted-foreground md:text-base">
            Pick a business — hear a real booking call, then watch the confirmation land.
          </p>
        </div>

        <div
          className="mx-auto mt-8 flex w-full max-w-2xl flex-wrap items-center justify-center gap-2"
          role="tablist"
          aria-label="Business type"
        >
          {SARA_BUSINESS_DEMOS.map((item) => {
            const selected = item.id === demo.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                disabled={busy}
                onClick={() => selectBusiness(item)}
                className={cn(
                  "shrink-0 rounded-full px-3.5 py-2 text-sm font-semibold transition-colors sm:px-4",
                  selected
                    ? "bg-brand-primary text-white shadow-sm shadow-brand-primary/25"
                    : "bg-muted text-[var(--brand-text)] hover:bg-[#D9E6F6]",
                  busy && !selected && "opacity-50",
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="relative mx-auto mt-8 max-w-lg">
          <div
            className="pointer-events-none absolute -inset-6 rounded-[2rem] bg-brand-primary/[0.07] blur-2xl"
            aria-hidden="true"
          />
          <div className="panel depth-card relative overflow-hidden ring-1 ring-brand-primary/10">
            <div className="flex items-center gap-3 border-b border-[var(--hairline)] px-5 py-4">
              <span
                className={cn(
                  "flex size-10 items-center justify-center rounded-full border",
                  busy
                    ? "border-brand-primary/40 bg-brand-primary/10 text-brand-primary"
                    : "border-[var(--hairline)] text-brand-dim",
                )}
              >
                <Phone className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 text-left">
                <p className="text-sm font-semibold">
                  {SARA_DEMO_META.agentName}
                  <span className="font-normal text-muted-foreground">
                    {" "}
                    · {demo.context}
                  </span>
                </p>
                <p className="mono-label mt-0.5" aria-live="polite">
                  {phase === "calling" && "Calling…"}
                  {phase === "in-progress" && "Call in progress"}
                  {phase === "ended" && "Call ended"}
                  {phase === "idle" && "Ready"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 px-5 pt-5">
              <SpeakerCard
                name={SARA_DEMO_META.agentName}
                role="AI agent"
                active={busy && activeTurn >= 0 && demo.turns[activeTurn]?.speaker === "agent"}
                agent
              />
              <SpeakerCard
                name={SARA_DEMO_META.callerLabel}
                role="Human"
                active={busy && activeTurn >= 0 && demo.turns[activeTurn]?.speaker === "caller"}
              />
            </div>

            <div className="mx-5 mt-4 h-1 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-brand-primary transition-[width] duration-150"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>

            <div className="mt-4 max-h-64 space-y-2.5 overflow-y-auto px-5 pb-2">
              {demo.turns.map((turn, index) => {
                const visible = phase === "ended" || index <= activeTurn;
                if (!visible && phase !== "idle") return null;
                if (phase === "idle") return null;
                return (
                  <div
                    key={`${demo.id}-${turn.speaker}-${index}`}
                    className={cn(
                      "rounded-xl px-3.5 py-2.5 text-left text-sm leading-relaxed",
                      turn.speaker === "agent"
                        ? "bg-brand-primary/[0.08] text-[var(--brand-text)]"
                        : "bg-muted/60 text-brand-muted",
                      index === activeTurn && busy && "ring-1 ring-brand-primary/35",
                    )}
                  >
                    <span className="mono-label mb-1 block">
                      {turn.speaker === "agent"
                        ? SARA_DEMO_META.agentName
                        : SARA_DEMO_META.callerLabel}
                    </span>
                    {turn.text}
                  </div>
                );
              })}
              {phase === "idle" ? (
                <p className="py-8 text-center text-sm text-muted-foreground">{demo.idleHint}</p>
              ) : null}
            </div>

            <div className="flex flex-col items-center gap-3 border-t border-[var(--hairline)] px-5 py-5">
              {error ? (
                <p className="text-center text-sm text-red-400" role="alert">
                  {error}
                </p>
              ) : null}
              <div className="flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
                {!busy ? (
                  <Button
                    type="button"
                    size="lg"
                    className="w-full rounded-full sm:w-auto sm:min-w-[200px]"
                    onClick={
                      phase === "ended"
                        ? () => {
                            hangUp();
                            void startCall();
                          }
                        : () => void startCall()
                    }
                  >
                    {phase === "ended" ? (
                      <>
                        <RotateCcw className="size-4" />
                        {buttonLabel}
                      </>
                    ) : (
                      <>
                        <Phone className="size-4" />
                        {buttonLabel}
                      </>
                    )}
                  </Button>
                ) : (
                  <Button
                    type="button"
                    size="lg"
                    variant="outline"
                    className="w-full rounded-full sm:w-auto sm:min-w-[200px]"
                    onClick={hangUp}
                  >
                    <PhoneOff className="size-4" />
                    End call
                  </Button>
                )}
              </div>
              <p className="text-center text-xs text-brand-dim">{SARA_DEMO_META.disclaimer}</p>
            </div>
          </div>

          {showConfirm ? (
            <div
              className="absolute inset-0 z-20 flex items-center justify-center bg-[#122038]/45 p-4 backdrop-blur-sm"
              role="dialog"
              aria-modal="true"
              aria-labelledby="sara-confirm-title"
            >
              <div className="panel depth-card relative w-full max-w-sm p-6 text-center shadow-2xl">
                <button
                  type="button"
                  className="absolute right-3 top-3 inline-flex size-9 items-center justify-center rounded-lg text-brand-dim hover:bg-muted hover:text-[var(--brand-text)]"
                  aria-label="Close confirmation"
                  onClick={() => setShowConfirm(false)}
                >
                  <X className="size-4" />
                </button>
                <span className="mx-auto flex size-12 items-center justify-center rounded-full border border-brand-primary/35 bg-brand-primary/15 text-brand-primary">
                  <Check className="size-6" aria-hidden="true" />
                </span>
                <h3 id="sara-confirm-title" className="mt-4 text-xl font-bold tracking-tight">
                  {demo.confirmation.title}
                </h3>
                <p className="mt-1 text-xs text-brand-dim">{demo.label}</p>
                <ul className="mt-4 space-y-2 text-sm text-[var(--brand-text)]">
                  {demo.confirmation.lines.map((line) => (
                    <li
                      key={line}
                      className="rounded-lg border border-[var(--hairline)] bg-muted/70 px-3 py-2.5"
                    >
                      {line}
                    </li>
                  ))}
                </ul>
                <Button
                  type="button"
                  className="mt-5 w-full rounded-full"
                  onClick={() => setShowConfirm(false)}
                >
                  Got it
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function SpeakerCard({
  name,
  role,
  active,
  agent,
}: {
  name: string;
  role: string;
  active: boolean;
  agent?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl px-3 py-3.5 text-center transition-colors",
        agent
          ? active
            ? "bg-[linear-gradient(165deg,#184CCB_0%,#2E63D6_55%,#155E75_100%)] text-white shadow-md shadow-brand-primary/25"
            : "bg-[linear-gradient(165deg,#E7F0FF_0%,#F8FBFF_48%,#D4E7FF_100%)] text-[var(--brand-text)]"
          : active
            ? "bg-[linear-gradient(165deg,#155E75_0%,#1C7C90_55%,#184CCB_100%)] text-white shadow-md shadow-secondary/20"
            : "bg-[linear-gradient(165deg,#E5F6F8_0%,#F8FCFD_48%,#D2F0F4_100%)] text-[var(--brand-text)]",
      )}
    >
      <span
        className={cn(
          "mx-auto flex size-9 items-center justify-center rounded-full",
          active
            ? "bg-white/15 text-white"
            : agent
              ? "bg-white text-brand-primary"
              : "bg-white text-secondary",
        )}
      >
        {agent ? <Phone className="size-3.5" /> : <User className="size-3.5" />}
      </span>
      <p className="mt-2 text-sm font-semibold">{name}</p>
      <p className={cn("text-xs", active ? "text-white/80" : "text-brand-muted")}>{role}</p>
      {active ? (
        <span className="mt-1.5 inline-flex gap-0.5" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="inline-block w-0.5 animate-pulse rounded-full bg-white"
              style={{ height: 10 + i * 3, animationDelay: `${i * 120}ms` }}
            />
          ))}
        </span>
      ) : null}
    </div>
  );
}


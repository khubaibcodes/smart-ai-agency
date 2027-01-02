"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { HOME_HERO } from "@/lib/constants/home";
import { SARA_BUSINESS_DEMOS } from "@/lib/constants/saraDemo";
import "./home.css";

/**
 * Playback state comes only from the audio element's own events, never from
 * a guess: a click moves to "loading", and only `playing` moves to "playing".
 */
type Playback = "idle" | "loading" | "playing" | "paused" | "ended" | "error";

const demo = SARA_BUSINESS_DEMOS.find((d) => d.id === HOME_HERO.demoId)!;

function formatTime(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export default function HomeHero() {
  const audio = useRef<HTMLAudioElement>(null);
  const transcript = useRef<HTMLOListElement>(null);
  const [state, setState] = useState<Playback>("idle");
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const started = state !== "idle";
  const active = started
    ? demo.turns.filter((turn) => turn.at <= time).length - 1
    : -1;
  const reached = HOME_HERO.moments.filter((m) => started && m.at <= time)
    .length;

  async function start() {
    const player = audio.current;
    if (!player) return;
    if (state === "ended" || state === "error") player.currentTime = 0;
    if (state === "error") player.load();
    setState("loading");
    try {
      await player.play();
    } catch (reason) {
      if (!(reason instanceof DOMException && reason.name === "AbortError")) {
        setState("error");
      }
    }
  }

  function toggle() {
    const player = audio.current;
    if (!player) return;
    if (state === "playing" || state === "loading") {
      player.pause();
      return;
    }
    void start();
  }

  /** The hero button always starts or restarts the same recording. */
  function heroStart() {
    if (state === "playing" || state === "loading") return;
    void start();
  }

  function scrollLine(index: number) {
    const panel = transcript.current;
    const line = panel?.children[index] as HTMLElement | undefined;
    if (!panel || !line) return;
    const below =
      line.offsetTop + line.offsetHeight > panel.scrollTop + panel.clientHeight;
    const above = line.offsetTop < panel.scrollTop;
    if (below || above) {
      // Scroll only inside the transcript; the page never moves.
      panel.scrollTop = line.offsetTop - panel.clientHeight / 3;
    }
  }

  const control = {
    idle: { icon: Play, label: "Play", status: "Ready · about 40 seconds" },
    loading: { icon: Loader2, label: "Loading", status: "Loading the call…" },
    playing: { icon: Pause, label: "Pause", status: "Playing" },
    paused: { icon: Play, label: "Resume", status: "Paused" },
    ended: { icon: RotateCcw, label: "Replay", status: "Call finished" },
    error: { icon: RotateCcw, label: "Retry", status: "The recording didn’t load" },
  }[state];
  const ControlIcon = control.icon;

  const heroLabel =
    state === "playing"
      ? "Sara is answering…"
      : state === "loading"
        ? "Loading the call…"
        : state === "ended"
          ? "Hear the call again"
          : HOME_HERO.cta;

  return (
    <section className="home-hero" id="home" aria-labelledby="hero-heading">
      <audio
        ref={audio}
        preload="none"
        src={demo.audioSrc}
        onPlaying={() => setState("playing")}
        onWaiting={() => setState("loading")}
        onPause={(e) => {
          if (!e.currentTarget.ended) setState("paused");
        }}
        onEnded={() => setState("ended")}
        onError={() => setState("error")}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => {
          const t = e.currentTarget.currentTime;
          setTime(t);
          scrollLine(demo.turns.filter((turn) => turn.at <= t).length - 1);
        }}
      />
      <div className="container-site home-hero-grid">
        <div className="home-hero-copy">
          <p className="home-eyebrow">{HOME_HERO.kicker}</p>
          <h1 id="hero-heading">{HOME_HERO.headline}</h1>
          <p className="home-hero-lead">{HOME_HERO.subline}</p>
          <div className="home-hero-actions">
            <button
              type="button"
              className="btn-square btn-primary home-hero-start"
              onClick={heroStart}
              aria-controls="talk-to-sara"
              aria-describedby="player-status"
            >
              {state === "loading" ? (
                <Loader2 className="spin" aria-hidden="true" />
              ) : state === "playing" ? (
                <span className="eq" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              ) : (
                <Play aria-hidden="true" fill="currentColor" />
              )}
              {heroLabel}
            </button>
            <a className="btn-square btn-quiet" href="#pricing">
              See pricing
            </a>
          </div>
        </div>

        <div
          className="home-player"
          id="talk-to-sara"
          role="region"
          aria-label={HOME_HERO.demoLabel}
          data-state={state}
        >
          <div className="home-player-head">
            <span className="home-tag">{HOME_HERO.demoLabel}</span>
            <span className="home-player-context">{demo.context}</span>
          </div>

          <div className="home-player-bar">
            <button
              type="button"
              className="btn-square btn-primary home-player-control"
              onClick={toggle}
              aria-label={`${control.label} the ${HOME_HERO.demoLabel.toLowerCase()}`}
            >
              <ControlIcon
                aria-hidden="true"
                className={state === "loading" ? "spin" : undefined}
                fill={state === "idle" || state === "paused" ? "currentColor" : "none"}
              />
              <span>{control.label}</span>
            </button>
            <div className="home-player-meter">
              <p id="player-status" role="status" aria-live="polite">
                {state === "error" ? (
                  <AlertCircle aria-hidden="true" />
                ) : null}
                {control.status}
                {duration > 0 && started ? (
                  <span className="home-time">
                    {formatTime(time)} / {formatTime(duration)}
                  </span>
                ) : null}
              </p>
              <div
                className="home-progress"
                role="progressbar"
                aria-label="Call progress"
                aria-valuemin={0}
                aria-valuemax={Math.round(duration) || 40}
                aria-valuenow={Math.round(time)}
              >
                <span
                  style={{
                    transform: `scaleX(${duration ? Math.min(time / duration, 1) : 0})`,
                  }}
                />
              </div>
            </div>
          </div>

          <ol className="home-moments" aria-label="What happens on the call">
            {HOME_HERO.moments.map((moment, i) => (
              <li key={moment.label} data-reached={i < reached}>
                <span className="home-moment-step" aria-hidden="true">
                  {i === HOME_HERO.moments.length - 1 ? (
                    <CheckCircle2 />
                  ) : (
                    i + 1
                  )}
                </span>
                <span>
                  <b>{moment.label}</b>
                  {moment.value}
                </span>
              </li>
            ))}
          </ol>

          <ol
            className="home-transcript"
            ref={transcript}
            aria-label="Call transcript"
            tabIndex={0}
          >
            {demo.turns.map((turn, i) => (
              <li
                key={turn.at}
                data-speaker={turn.speaker}
                aria-current={active === i ? "true" : undefined}
              >
                <b>{turn.speaker === "agent" ? "Sara" : "Caller"}</b>
                {turn.text}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

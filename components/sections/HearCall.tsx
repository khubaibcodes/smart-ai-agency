"use client";

import { useRef, useState } from "react";
import { Loader2, Pause, Play, RotateCcw } from "lucide-react";
import { HEAR_CALL, HOME_CALL as demo } from "@/lib/constants/home";
import { pauseOtherMedia } from "@/lib/media";
import { sampleNote } from "@/lib/sara-demo";
import "./home.css";

/**
 * Playback state comes only from the audio element's own events, never from
 * a guess: a click moves to "loading", and only `playing` moves to "playing".
 */
type Playback = "idle" | "loading" | "playing" | "paused" | "ended" | "error";

const CONTROL = {
  idle: { icon: Play, label: "Play the call", status: "About 20 seconds" },
  loading: { icon: Loader2, label: "Loading", status: "Loading the call…" },
  playing: { icon: Pause, label: "Pause", status: "Playing" },
  paused: { icon: Play, label: "Carry on", status: "Paused" },
  ended: { icon: RotateCcw, label: "Play again", status: "Finished" },
  error: { icon: RotateCcw, label: "Try again", status: "The recording didn’t load" },
} as const;

function formatTime(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/**
 * A sample call next to the note it makes. The whole note shows before you
 * press play, then it fills in line by line as the caller speaks.
 */
export default function HearCall() {
  const audio = useRef<HTMLAudioElement>(null);
  const [state, setState] = useState<Playback>("idle");
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const started = state !== "idle" && state !== "error";
  const reached = (at: number) => !started || state === "ended" || at <= time;
  const active = started ? demo.turns.filter((turn) => turn.at <= time).length - 1 : -1;

  async function toggle() {
    const player = audio.current;
    if (!player) return;
    if (state === "playing" || state === "loading") return player.pause();
    if (state === "ended" || state === "error") player.currentTime = 0;
    if (state === "error") player.load();
    setState("loading");
    try {
      await player.play();
    } catch (reason) {
      if (!(reason instanceof DOMException && reason.name === "AbortError")) setState("error");
    }
  }

  const { icon: Icon, label, status } = CONTROL[state];

  return (
    <section id="talk-to-sara" className="home-section hear" aria-labelledby="hear-heading">
      <audio
        ref={audio}
        preload="none"
        src={demo.audioSrc}
        onPlaying={(e) => {
          pauseOtherMedia(e.currentTarget);
          setState("playing");
        }}
        onWaiting={() => setState("loading")}
        onPause={(e) => {
          if (!e.currentTarget.ended) setState("paused");
        }}
        onEnded={() => setState("ended")}
        onError={() => setState("error")}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
      />
      <div className="container-site hear-grid">
        <div className="hear-call" role="region" aria-label="Sample call" data-state={state}>
          <h2 id="hear-heading">{HEAR_CALL.heading}</h2>
          <p className="hear-lead">{HEAR_CALL.lead}</p>
          <div className="hear-bar">
            <button type="button" className="btn-square btn-primary hear-control" onClick={toggle}>
              <Icon
                aria-hidden="true"
                className={state === "loading" ? "spin" : undefined}
                fill={Icon === Play ? "currentColor" : "none"}
              />
              {label}
            </button>
            <p id="player-status" role="status" aria-live="polite">
              {status}
              {duration > 0 && started ? (
                <span>
                  {formatTime(time)} / {formatTime(duration)}
                </span>
              ) : null}
            </p>
            <div
              className="hear-progress"
              role="progressbar"
              aria-label="Call progress"
              aria-valuemin={0}
              aria-valuemax={Math.round(duration) || 19}
              aria-valuenow={Math.round(time)}
            >
              <span
                style={{ transform: `scaleX(${duration ? Math.min(time / duration, 1) : 0})` }}
              />
            </div>
          </div>
          <ol className="hear-lines" aria-label="What they say">
            {demo.turns.map((turn, i) => (
              <li
                key={turn.at}
                data-speaker={turn.speaker}
                data-said={started && i <= active}
                aria-current={active === i && state !== "ended" ? "true" : undefined}
              >
                <b>{turn.speaker === "agent" ? "Sara" : "Caller"}</b>
                {turn.text}
              </li>
            ))}
          </ol>
        </div>

        <div className="hear-note">
          <div className="slip slip-big">
            <h3>{HEAR_CALL.note.title}</h3>
            <dl>
              {HEAR_CALL.note.rows.map((row) => (
                <div key={row.label}>
                  <dt>{row.label}</dt>
                  <dd data-on={reached(row.at)}>
                    <span>{row.value}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <ul>
              {HEAR_CALL.note.ticks.map((tick) => (
                <li key={tick.label} data-on={reached(tick.at)}>
                  <i className="tick" aria-hidden="true" />
                  {tick.label}
                </li>
              ))}
            </ul>
          </div>
          <p>{sampleNote}</p>
        </div>
      </div>
    </section>
  );
}

"use client";

import { type Ref, useImperativeHandle, useRef, useState } from "react";
import { Play } from "lucide-react";
import { PROMO_TRANSCRIPT, PROMO_VIDEO } from "@/lib/constants";
import { pauseOtherMedia } from "@/lib/media";
import "./sara-video.css";

export type SaraVideoHandle = { start: () => void };

/**
 * The film player. Nothing but the poster downloads until someone presses play,
 * and it never starts by itself, because the film has a voice.
 */
export default function SaraVideo({ ref }: { ref?: Ref<SaraVideoHandle> }) {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);

  async function start() {
    const player = video.current;
    if (!player || !player.paused) return;
    setFailed(false);
    setStarted(true);
    try {
      await player.play();
      player.focus({ preventScroll: true });
    } catch (reason) {
      // Pressing pause straight away is not a failure.
      if (reason instanceof DOMException && reason.name === "AbortError") return;
      setStarted(false);
      setFailed(true);
    }
  }

  useImperativeHandle(ref, () => ({ start: () => void start() }));

  return (
    <div className="film" id="film">
      <div className="film-frame">
        <video
          ref={video}
          poster={PROMO_VIDEO.poster}
          width={PROMO_VIDEO.width}
          height={PROMO_VIDEO.height}
          preload="none"
          controls={started}
          playsInline
          aria-label={PROMO_VIDEO.title}
          onPlay={(e) => pauseOtherMedia(e.currentTarget)}
          onEnded={() => setStarted(false)}
        >
          {PROMO_VIDEO.sources.map((source) => (
            <source key={source.src} src={source.src} type={source.type} />
          ))}
        </video>
        {!started && (
          <button type="button" onClick={start} className="film-play">
            <span aria-hidden="true">
              <Play size={26} fill="currentColor" />
            </span>
            <b>
              Play the film
              <small>{PROMO_VIDEO.seconds} seconds, with sound</small>
            </b>
          </button>
        )}
      </div>
      {failed && (
        <p role="alert" className="film-error">
          The film didn’t play here. You can read it below instead.
        </p>
      )}
      <details className="film-script">
        <summary>Read the film instead</summary>
        <ol>
          {PROMO_TRANSCRIPT.map((line) => (
            <li key={line.at}>
              <b>{line.who}</b>
              {line.text}
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
}

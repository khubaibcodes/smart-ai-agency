"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";
import { PROMO_TRANSCRIPT, PROMO_VIDEO } from "@/lib/constants";
import "./sara-video.css";

/**
 * The 60-second brand film.
 *
 * Weight is the whole design here. The film is ~3.4 MB even after encoding,
 * which is more than the rest of the page put together, so it must cost
 * nothing until someone asks for it: `preload="none"` plus a 50 KB poster
 * means a visitor who scrolls past downloads the poster and not a frame more.
 * The <video> carries no `src` of its own — only <source> children — so the
 * browser has nothing to fetch until `load()` is called.
 *
 * It never autoplays. The film has a voice-over, and sound that starts by
 * itself is the fastest way to make someone close the tab.
 */
export default function SaraVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);

  async function start() {
    const player = video.current;
    if (!player) return;
    setFailed(false);
    setStarted(true);
    // The sources exist in the markup but nothing has been fetched yet.
    player.load();
    try {
      await player.play();
    } catch (reason) {
      // A cancelled play (the visitor hit pause immediately) is not a failure.
      if (reason instanceof DOMException && reason.name === "AbortError") return;
      setFailed(true);
    }
  }

  return (
    <section
      id="how-sara-works"
      className="sara-video"
      aria-labelledby="sara-video-heading"
    >
      <div className="container-site">
        <h2 id="sara-video-heading">{PROMO_VIDEO.title}</h2>
        <p className="sara-video-sub">{PROMO_VIDEO.summary}</p>

        <div className="sara-video-frame" data-started={started || undefined}>
          <video
            ref={video}
            poster={PROMO_VIDEO.poster}
            width={PROMO_VIDEO.width}
            height={PROMO_VIDEO.height}
            preload="none"
            controls={started}
            playsInline
            onEnded={() => setStarted(false)}
          >
            {PROMO_VIDEO.sources.map((source) => (
              <source key={source.src} src={source.src} type={source.type} />
            ))}
          </video>

          {/* The poster is the button until the film starts. Once it plays the
              native controls take over, so there is only ever one way to
              pause, scrub or change the volume. */}
          {!started && (
            <button type="button" onClick={start} className="sara-video-play">
              <span aria-hidden="true">
                <Play size={26} fill="currentColor" />
              </span>
              Play the one-minute film
              <small>60 seconds · sound on · captions on screen</small>
            </button>
          )}
        </div>

        {failed && (
          <p role="alert" className="sara-video-error">
            The film would not play here. The full script is below, and you can{" "}
            <a href="/#talk-to-sara">hear a real sample call</a> instead.
          </p>
        )}

        {/* Burned-in captions are pixels: they are unreadable to a screen
            reader and to every crawler. The script as text is how this
            section says what the film says. */}
        <details className="sara-video-script">
          <summary>Read the script instead</summary>
          <ol>
            {PROMO_TRANSCRIPT.map((line) => (
              <li key={line.at}>
                <b>
                  {String(Math.floor(line.at / 60)).padStart(2, "0")}:
                  {String(line.at % 60).padStart(2, "0")}
                </b>
                {line.text}
              </li>
            ))}
          </ol>
        </details>
      </div>
    </section>
  );
}

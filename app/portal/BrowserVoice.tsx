"use client";
import { useState, useRef, useEffect } from "react";
import { beginTest } from "./browser-test";

export default function BrowserVoice({ revision }: { revision: number }) {
  const [active, setActive] = useState(false);
  const [consent, agree] = useState(false);
  const [message, say] = useState("");
  const [resume, setResume] = useState<undefined | (() => void)>();
  const stop = useRef<null | (() => void)>(null);
  useEffect(() => {
    const leave = () => stop.current?.();
    window.addEventListener("pagehide", leave);
    return () => {
      window.removeEventListener("pagehide", leave);
      leave();
    };
  }, []);
  function start() {
    if (stop.current || !consent) return;
    agree(false);
    setActive(true);
    say("Checking test access and microphone…");
    stop.current = beginTest(revision, (text, done, playback) => {
      setResume(() => playback);
      say(text);
      if (done) {
        stop.current = null;
        setActive(false);
      }
    });
  }
  return (
    <section className="sp-card sp-stack">
      <h2>Test the Retell voice</h2>
      <p>
        Use fictional details. Microphone audio goes to Retell. This test
        requests up to 60 seconds and cannot book appointments. A failed start
        can use the daily attempt.
      </p>
      {!active && (
        <label className="sp-check">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => agree(e.target.checked)}
          />
          I approve one test that may incur provider charges.
        </label>
      )}
      {active ? (
        <button
          type="button"
          className="sp-soft"
          onClick={() => stop.current?.()}
        >
          Stop test
        </button>
      ) : (
        <button
          type="button"
          className="sp-primary"
          disabled={!consent}
          onClick={start}
        >
          Start voice test
        </button>
      )}
      {active && resume && (
        <button type="button" className="sp-soft" onClick={() => resume?.()}>
          Enable audio
        </button>
      )}
      <p role="status">{message}</p>
    </section>
  );
}

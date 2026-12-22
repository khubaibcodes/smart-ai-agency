"use client";

import { useEffect, useRef, useState } from "react";
import type { RetellWebClient } from "retell-client-js-sdk";

type Status = "idle" | "connecting" | "live" | "ended" | "error";
type Connection = {
  callId: string;
  accessToken: string;
  transport: "gateway";
  iceServers: RTCIceServer[];
  expiresAt: number;
};

export default function RetellVoiceTest({
  enabled,
  ready,
  revision,
}: {
  enabled: boolean;
  ready: boolean;
  revision: number;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [consent, setConsent] = useState(false);
  const [message, setMessage] = useState("");
  const sdk = useRef<RetellWebClient | null>(null);
  const generation = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const active = status === "connecting" || status === "live";

  useEffect(
    () => () => {
      generation.current++;
      if (timer.current) clearTimeout(timer.current);
      sdk.current?.removeAllListeners();
      sdk.current?.stopCall();
      sdk.current = null;
    },
    [],
  );

  function end(next: Status, detail = "") {
    generation.current++;
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const client = sdk.current;
    sdk.current = null;
    client?.removeAllListeners();
    client?.stopCall();
    setStatus(next);
    setMessage(detail);
    setConsent(false);
  }

  async function start() {
    if (!enabled || !ready || !consent || active) return;
    const id = ++generation.current;
    setStatus("connecting");
    setMessage("Requesting your private test session…");
    try {
      const response = await fetch("/api/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(45000),
        body: JSON.stringify({ op: "web_test", revision, acceptCharges: true }),
      });
      const result = await response.json();
      if (id !== generation.current) return;
      if (!response.ok)
        throw Error(result.error || "The test session could not start.");
      const call = result as Connection;
      if (
        !call.callId ||
        !call.accessToken ||
        call.transport !== "gateway" ||
        !Array.isArray(call.iceServers) ||
        !(call.expiresAt > Date.now())
      )
        throw Error("Retell returned an expired or invalid session.");
      const { RetellWebClient } = await import("retell-client-js-sdk");
      if (id !== generation.current) return;
      const client = new RetellWebClient();
      sdk.current = client;
      client.on("call_started", () => {
        if (id !== generation.current) return;
        setStatus("live");
        setMessage("Connected to your Retell agent. Speak naturally.");
      });
      client.on("call_ended", () => {
        if (id === generation.current) end("ended", "Test call ended.");
      });
      client.on("error", () => {
        if (id === generation.current)
          end(
            "error",
            "Voice connection failed. Check microphone access and your Retell account.",
          );
      });
      // The provider also enforces the 2-minute maximum. Close even a stuck join.
      timer.current = setTimeout(() => {
        if (id === generation.current) end("ended", "Test time limit reached.");
      }, 120000);
      setMessage("Allow microphone access to join.");
      await client.startCall({
        callId: call.callId,
        accessToken: call.accessToken,
        transport: call.transport,
        iceServers: call.iceServers,
      });
      if (id !== generation.current) client.stopCall();
    } catch (error) {
      if (id === generation.current)
        end(
          "error",
          error instanceof Error
            ? error.message
            : "Could not start the test call.",
        );
    }
  }

  return (
    <section className="sp-card sp-stack" aria-label="Retell voice test">
      <h2>Real voice test</h2>
      <p>
        Speak to your synced Retell agent in your browser for up to two minutes.
        This test uses your selected voice and business knowledge. Live
        bookings, phone routing and messages are disabled for the test.
      </p>
      {!enabled ? (
        <p>Live voice testing has not been enabled for this deployment.</p>
      ) : !ready && !active ? (
        <p>
          Save your voice settings and sync your agent in Connections to unlock
          testing.
        </p>
      ) : (
        <>
          {!active && (
            <label className="sp-check">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              I understand that Retell may charge my connected account for this
              test.
            </label>
          )}
          {active ? (
            <button
              type="button"
              className="sp-primary"
              onClick={() => end("ended", "Test call stopped.")}
            >
              {status === "connecting" ? "Cancel connection" : "End test call"}
            </button>
          ) : (
            <button
              type="button"
              className="sp-primary"
              disabled={!consent || !ready}
              onClick={start}
            >
              Start live voice test
            </button>
          )}
        </>
      )}
      {message && <p role="status">{message}</p>}
    </section>
  );
}

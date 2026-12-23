"use client";
import { useState, useRef, useEffect, type ReactNode } from "react";
import type { PortalView } from "@/lib/portal/profile";
import { beginTest, browser, validApproval } from "./browser-test";

export default function BrowserVoice({ account, dirty, connections, children }: {
  account: PortalView;
  dirty: boolean;
  connections: () => void;
  children: ReactNode;
}) {
  const [practice, setPractice] = useState(false);
  const [used, markUsed] = useState<string>();
  const { profile, voices, synced, agent, retell, phone, revision } = account;
  const voice = voices.find(v => v.id === profile.voice && v.gender === profile.gender);
  const reason = dirty ? "Save your changes before testing the updated voice."
    : phone ? "Live tests require a workspace without a linked phone."
    : !retell ? "This workspace has no Retell connection. Check the business above before connecting an account."
    : !voice ? "Choose a Retell voice below and save it."
    : !agent || !synced ? "Sync the saved voice and receptionist in Connections first."
    : process.env.NEXT_PUBLIC_SARA_VOICE_TEST !== "yes"
      ? "Live testing is off." + (voice.url ? " You can still listen to the recorded voice sample below." : "")
      : "";
  return (
    <section className="sp-card sp-stack sp-voice-panel">
      <div>
        <strong>Signed in · {account.email}</strong>
        <h2>{profile.business || "Business profile incomplete"}</h2>
        <p>For a different business, sign out and use its workspace email.</p>
      </div>
      <div className="sp-voice-modes" role="group" aria-label="Conversation mode">
        <button type="button" className="sp-soft" aria-pressed={!practice} onClick={() => setPractice(false)}>Retell voice test</button>
        <button type="button" className="sp-soft" aria-pressed={practice} onClick={() => setPractice(true)}>Browser practice</button>
      </div>
      {practice ? (
        <>
          <p><strong>Browser practice only.</strong> Cloudflare AI answers using your device’s voice. This does not use Retell or test the imported voice.</p>
          {children}
        </>
      ) : (
        <>
          <div>
            <h3>{profile.agent || "Sara"} · {voice?.name || "No voice selected"}{voice?.accent && " · " + voice.accent}</h3>
            <p>
              {retell
                ? voices.length + (voices.length === 1 ? " saved Retell voice" : " saved Retell voices")
                : "Retell disconnected"} · {agent && synced ? "Agent synced" : "Setup pending"}
            </p>
          </div>
          {reason ? (
            <>
              <p role="status">{reason}</p>
              {!dirty && !phone && (!retell || (voice && (!agent || !synced))) && (
                <button type="button" className="sp-soft" onClick={connections}>Open Connections</button>
              )}
            </>
          ) : <TestAccess revision={revision} used={used} markUsed={markUsed} />}
        </>
      )}
    </section>
  );
}

type TestProps = {
  revision: number;
  used?: string;
  markUsed: (id: string) => void;
};

function TestAccess({ revision, used, markUsed }: TestProps) {
  const [attempt, refresh] = useState(0);
  const [approval, approve] = useState<string>();
  const [status, setStatus] = useState("Checking this workspace’s test access…");
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    let mounted = true;
    // Prepare never uses a reservation, requests the microphone or starts audio.
    fetch("/api/portal/rehearsal", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ op: "prepare", revision }),
      signal: controller.signal, cache: "no-store", redirect: "error",
    }).then(async response => {
      const data = response.ok ? await response.json() : null;
      if (!mounted) return;
      if (response.status === 401) setStatus("Sign in again to check test access.");
      else if (response.status === 403) setStatus("This workspace has no test approval. Check the business and sign-in email above.");
      else if (response.status === 409) setStatus("Your workspace changed. Refresh the page to load the saved settings.");
      else if (response.status === 404 || (data?.prepared && !data.approval))
        setStatus("No active test window for this workspace. Ask for a new window when you’re ready.");
      else {
        const id = validApproval(data);
        if (id) approve(id);
        else setStatus("Could not verify live test access.");
      }
    }).catch(() => {
      if (mounted) setStatus("Could not verify live test access.");
    }).finally(() => clearTimeout(timer));
    return () => { mounted = false; clearTimeout(timer); controller.abort(); };
  }, [revision, attempt]);
  if (approval) return (
    <LiveTest revision={revision} approval={approval} used={used} markUsed={markUsed} />
  );
  return (
    <>
      <p role="status">{status}</p>
      <button type="button" className="sp-soft" onClick={() => {
        setStatus("Checking this workspace’s test access…");
        refresh(value => value + 1);
      }}>Check access again</button>
    </>
  );
}

function LiveTest({ revision, approval, used, markUsed }: TestProps & { approval: string }) {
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
    if (stop.current || !consent || used === approval) return;
    agree(false);
    setActive(true);
    say("Checking test access and microphone…");
    stop.current = beginTest(revision, approval, (text, done, playback) => {
      setResume(() => playback);
      say(text);
      if (done) {
        stop.current = null;
        setActive(false);
      }
    }, browser, () => markUsed(approval));
  }
  if (!active && used === approval) return (
    <p role="status">{message} A test was requested for this window. Check with the agency before another attempt.</p>
  );
  return (
    <div className="sp-stack">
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
          Start Retell voice test
        </button>
      )}
      {active && resume && (
        <button type="button" className="sp-soft" onClick={() => resume?.()}>
          Enable audio
        </button>
      )}
      <p role="status">{message}</p>
    </div>
  );
}

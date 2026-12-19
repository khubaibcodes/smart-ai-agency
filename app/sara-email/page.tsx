"use client";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function SaraEmail() {
  const [state, set] = useState("ready");
  const [stop, setStop] = useState(false);
  async function submit(cancel: boolean) {
    set("busy");
    const token = location.hash.slice(1);
    try {
      const response = await fetch("/api/sara", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: cancel ? "stop" : "confirm", token }),
      });
      if (response.ok) {
        history.replaceState(null, "", location.pathname);
        set(cancel ? "stopped" : "confirmed");
      } else set(response.status === 503 ? "retry" : "expired");
    } catch {
      set("retry");
    }
  }
  return (
    <main className="grid min-h-dvh place-items-center bg-blue-50 p-6">
      <section className="max-w-md rounded-3xl bg-white p-8 shadow-xl">
        <p className="mono-label">Smart AI Solutions</p>
        <h1 className="my-4 text-3xl font-bold">Sara email preferences</h1>
        <div aria-live="polite">
          {state === "confirmed" ? (
            "Email confirmed. Your personalised demo is queued."
          ) : state === "stopped" ? (
            "You’re unsubscribed from Sara emails."
          ) : state === "expired" ? (
            "This link is invalid, expired or no longer active."
          ) : (
            <>
              {state === "retry" && <p>We couldn’t save that. Please retry.</p>}
              <p>
                Confirm the demo and the email preferences listed in your
                request email, or unsubscribe below.
              </p>
              <div className="mt-5 flex flex-wrap gap-4">
                <Button
                  disabled={state === "busy"}
                  onClick={() => submit(false)}
                >
                  Confirm my demo
                </Button>
                <Button
                  variant="outline"
                  disabled={state === "busy"}
                  onClick={() => {
                    setStop(true);
                    void submit(true);
                  }}
                >
                  {stop && state === "busy" ? "Saving…" : "Unsubscribe"}
                </Button>
              </div>
            </>
          )}
        </div>
        <Link className="mt-6 block text-blue-700 underline" href="/#try-sara">
          Back to Sara
        </Link>
      </section>
    </main>
  );
}

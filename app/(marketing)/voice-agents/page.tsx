"use client";

import { useEffect } from "react";

/** Voice demo now lives on the homepage as Talk to Sara. */
export default function VoiceAgentsPage() {
  useEffect(() => {
    window.location.replace("/#talk-to-sara");
  }, []);

  return (
    <main className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
      Taking you to Talk to Sara…
    </main>
  );
}

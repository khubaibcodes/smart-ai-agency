"use client";

import { useEffect } from "react";

export default function VoiceAgentsPage() {
  useEffect(() => {
    window.location.replace("/#demo");
  }, []);

  return (
    <main className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
      Taking you to the voice demo…
    </main>
  );
}

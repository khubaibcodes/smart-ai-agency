"use client";

import { useEffect } from "react";

export default function AboutPage() {
  useEffect(() => {
    window.location.replace("/#about");
  }, []);

  return (
    <main className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
      Taking you to about…
    </main>
  );
}

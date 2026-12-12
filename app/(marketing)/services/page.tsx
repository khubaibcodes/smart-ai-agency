"use client";

import { useEffect } from "react";

export default function ServicesPage() {
  useEffect(() => {
    window.location.replace("/#services");
  }, []);

  return (
    <main className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
      Taking you to solutions…
    </main>
  );
}

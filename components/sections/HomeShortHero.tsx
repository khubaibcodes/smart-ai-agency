"use client";

import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import { HOME_SHORT } from "@/lib/constants/saraDemo";
import { Magnetic } from "@/components/ui/motion-primitives";
import { Button } from "@/components/ui/button";

export default function HomeShortHero() {
  return (
    <section
      id="home"
      className="relative flex min-h-[calc(100vh-var(--navbar-h))] items-center overflow-hidden pt-[var(--navbar-h)]"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(217,161,91,0.08),transparent_55%)]"
        aria-hidden="true"
      />
      <div className="container-site relative z-10 py-16 text-center md:py-24">
        <p className="mono-label">
          <span
            className="mr-2.5 inline-block size-1.5 rounded-full bg-brand-primary align-middle"
            aria-hidden="true"
          />
          {HOME_SHORT.eyebrow}
        </p>
        <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold leading-[1.05] tracking-[-0.04em] sm:text-5xl md:text-6xl lg:text-[4.25rem]">
          {HOME_SHORT.headline}
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-brand-muted md:text-lg">
          {HOME_SHORT.subline}
        </p>
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Magnetic>
            <Button asChild size="lg" className="min-w-[180px] rounded-full">
              <a href={HOME_SHORT.primaryCta.href}>
                <Phone className="size-4" />
                {HOME_SHORT.primaryCta.label}
              </a>
            </Button>
          </Magnetic>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="min-w-[180px] rounded-full border-white/15 bg-transparent"
          >
            <Link href={HOME_SHORT.secondaryCta.href}>
              {HOME_SHORT.secondaryCta.label}
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

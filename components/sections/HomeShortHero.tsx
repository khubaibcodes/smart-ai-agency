"use client";

import Link from "next/link";
import { ArrowRight, Phone, Sparkles } from "lucide-react";
import { HOME_SHORT } from "@/lib/constants/saraDemo";
import { Magnetic } from "@/components/ui/motion-primitives";
import { Button } from "@/components/ui/button";

export default function HomeShortHero() {
  return (
    <section
      id="home"
      className="relative flex min-h-[calc(100vh-var(--navbar-h))] items-center overflow-hidden pt-[var(--navbar-h)]"
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(217,161,91,0.16),transparent_55%)]" />
        <div className="absolute -left-24 top-1/3 size-72 rounded-full bg-brand-primary/[0.07] blur-3xl" />
        <div className="absolute -right-16 bottom-1/4 size-80 rounded-full bg-brand-primary/[0.05] blur-3xl" />
        <div className="hero-grid-mask absolute inset-0 opacity-20" />
      </div>

      <div className="container-site relative z-10 py-16 text-center md:py-24">
        <p className="inline-flex items-center gap-2 rounded-full border border-brand-primary/25 bg-brand-primary/[0.08] px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-brand-primary">
          <Sparkles className="size-3.5" aria-hidden="true" />
          {HOME_SHORT.eyebrow}
        </p>

        <h1 className="mx-auto mt-7 max-w-3xl text-4xl font-bold leading-[1.05] tracking-[-0.04em] sm:text-5xl md:text-6xl lg:text-[4.35rem]">
          {HOME_SHORT.headline.split(" ").slice(0, -1).join(" ")}{" "}
          <span className="gradient-text">{HOME_SHORT.headline.split(" ").slice(-1)[0]}</span>
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-brand-muted md:text-lg">
          {HOME_SHORT.subline}
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Magnetic>
            <Button asChild size="lg" className="min-w-[200px] rounded-full shadow-lg shadow-brand-primary/20">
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
            className="min-w-[180px] rounded-full border-white/15 bg-transparent hover:border-brand-primary/40 hover:bg-brand-primary/[0.06]"
          >
            <Link href={HOME_SHORT.secondaryCta.href}>
              {HOME_SHORT.secondaryCta.label}
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>

        <div className="mx-auto mt-10 flex max-w-md flex-wrap items-center justify-center gap-2 text-[12px] text-brand-dim">
          <span className="rounded-full border border-[var(--hairline)] bg-white/[0.03] px-3 py-1">
            Answers in under a ring
          </span>
          <span className="rounded-full border border-[var(--hairline)] bg-white/[0.03] px-3 py-1">
            Books live calendar
          </span>
          <span className="rounded-full border border-[var(--hairline)] bg-white/[0.03] px-3 py-1">
            SMS confirmation
          </span>
        </div>
      </div>
    </section>
  );
}

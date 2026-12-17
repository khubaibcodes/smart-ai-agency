"use client";

import Image from "next/image";
import Link from "next/link";
import { Phone, Sparkles } from "lucide-react";
import { HOME_SHORT } from "@/lib/constants/saraDemo";
import { Magnetic } from "@/components/ui/motion-primitives";
import { Button } from "@/components/ui/button";

export default function HomeShortHero() {
  return (
    <section
      id="home"
      className="relative overflow-hidden pt-[var(--navbar-h)]"
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_55%_at_50%_-8%,rgba(165,223,255,0.55),transparent_58%)]" />
        <div className="absolute -left-20 top-1/4 size-64 rounded-full bg-brand-primary/[0.08] blur-3xl" />
        <div className="absolute -right-16 bottom-1/5 size-72 rounded-full bg-accent/40 blur-3xl" />
        <div className="hero-grid-mask absolute inset-0 opacity-40" />
      </div>

      <div className="container-site relative z-10 py-12 sm:py-16 lg:py-20">
        {/* Mobile: copy → art. Desktop: two-column split. */}
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-12 xl:gap-16">
          <div className="min-w-0 text-left">
            <p className="inline-flex items-center gap-2 rounded-full bg-brand-primary px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-sm shadow-brand-primary/25">
              <Sparkles className="size-3.5 shrink-0" aria-hidden="true" />
              {HOME_SHORT.eyebrow}
            </p>

            <h1 className="mt-5 max-w-xl text-[2rem] font-bold leading-[1.08] tracking-[-0.04em] sm:text-4xl md:text-5xl lg:text-[3.35rem]">
              {HOME_SHORT.headline.split(" ").slice(0, -1).join(" ")}{" "}
              <span className="gradient-text">
                {HOME_SHORT.headline.split(" ").slice(-1)[0]}
              </span>
            </h1>

            <p className="mt-4 max-w-md text-base leading-relaxed text-brand-muted sm:text-lg">
              {HOME_SHORT.subline}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Magnetic className="w-full sm:w-auto">
                <Button
                  asChild
                  size="lg"
                  className="h-12 w-full rounded-full px-7 shadow-lg shadow-brand-primary/25 sm:min-w-[220px] sm:w-auto"
                >
                  <Link href={HOME_SHORT.secondaryCta.href}>
                    <Phone className="size-4" />
                    {HOME_SHORT.secondaryCta.label}
                  </Link>
                </Button>
              </Magnetic>
              <Button
                asChild
                size="lg"
                variant="link"
                className="h-11 justify-center px-1 text-secondary sm:justify-start"
              >
                <a href={HOME_SHORT.primaryCta.href}>{HOME_SHORT.primaryCta.label}</a>
              </Button>
            </div>

            <div className="mt-8 flex flex-wrap gap-2">
              <span className="rounded-full bg-brand-primary px-3.5 py-1.5 text-[13px] font-semibold text-white shadow-sm shadow-brand-primary/25">
                Answers in under a ring
              </span>
              <span className="rounded-full bg-brand-primary px-3.5 py-1.5 text-[13px] font-semibold text-white shadow-sm shadow-brand-primary/25">
                Books live calendar
              </span>
              <span className="rounded-full bg-brand-primary px-3.5 py-1.5 text-[13px] font-semibold text-white shadow-sm shadow-brand-primary/25">
                SMS confirmation
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
            <div
              className="pointer-events-none absolute -inset-4 rounded-[2rem] bg-accent/30 blur-2xl sm:-inset-6"
              aria-hidden="true"
            />
            <div className="relative overflow-hidden rounded-2xl border border-[var(--hairline)] bg-white shadow-[0_24px_60px_-28px_rgba(24,76,203,0.35)] sm:rounded-3xl">
              <Image
                src="/images/hero-cobalt-ice.jpg"
                alt="Smart AI Solutions AI receptionist demo — cobalt call waveform and calendar booking confirmation"
                width={1600}
                height={1200}
                priority
                sizes="(max-width: 1023px) 100vw, 50vw"
                className="h-auto w-full object-cover object-center"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import {
  HOME_SERVICE_HIGHLIGHTS,
  POSITIONING,
  SERVICES,
  SOLUTION_CATALOG,
} from "@/lib/constants";
import { StaggerGroup, StaggerItem } from "@/components/ui/motion-primitives";
import SectionBadge from "@/components/ui/section-badge";
import SectionHeader from "@/components/ui/section-header";
import Spotlight from "@/components/ui/spotlight";
import { ServiceIcon } from "@/components/ui/service-icon";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Asymmetric bento grid + full catalogue strip.
 *
 * Short blurbs keep mobile scanning easy. The chip strip below proves breadth
 * (all solutions) without another wall of paragraphs.
 */
const SPANS = [
  "lg:col-span-3 lg:row-span-2",
  "lg:col-span-3",
  "lg:col-span-3",
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-2",
  "sm:col-span-2 lg:col-span-6",
];

export default function BentoServices() {
  const [feature, ...rest] = HOME_SERVICE_HIGHLIGHTS;
  const featureDetail = SERVICES.find((service) => service.id === feature.id);

  return (
    <section id="services" className="section-cv section-padding scroll-mt-[var(--navbar-h)]">
      <div className="container-site">
        <SectionHeader
          badge={
            <SectionBadge>
              <Sparkles className="size-4" />
              What We Build
            </SectionBadge>
          }
          title={
            <>
              AI solutions for <span className="gradient-text">every business</span>
            </>
          }
          subtitle="Voice, messaging, websites, documents, automation, and more — pick what you need, or let us connect them into one system."
        />

        <div className="mx-auto mb-10 grid max-w-6xl gap-8 rounded-2xl border border-[var(--hairline)] bg-brand-bg-2/50 p-5 sm:p-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-12">
          <div>
            <h3 className="text-2xl font-bold tracking-[-0.02em] md:text-[1.75rem]">
              {POSITIONING.framing.title}
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground md:text-base">
              {POSITIONING.framing.body}
            </p>
          </div>

          <StaggerGroup className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {POSITIONING.framing.jobs.map((job) => (
              <StaggerItem key={job}>
                <div className="flex min-h-11 items-center gap-2.5 text-sm">
                  <span
                    className="size-1.5 shrink-0 rounded-full bg-brand-primary/70"
                    aria-hidden="true"
                  />
                  {job}
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>

        <StaggerGroup className="mx-auto grid max-w-6xl auto-rows-[minmax(0,auto)] gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <StaggerItem className={cn("h-full sm:col-span-2", SPANS[0])}>
            <Spotlight className="panel group flex h-full flex-col overflow-hidden p-5 sm:p-7">
              <div className="mb-4 flex size-12 items-center justify-center rounded-2xl border border-brand-primary/20 bg-brand-primary/[0.08] text-brand-primary sm:mb-5 sm:size-14">
                <ServiceIcon name={feature.icon} className="size-6 sm:size-7" />
              </div>

              <span className="mono-label">01 · Flagship</span>
              <h3 className="mt-2 text-xl font-bold sm:text-[1.7rem]">{feature.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {feature.description}
              </p>

              {featureDetail ? (
                <ul className="mt-5 space-y-2 border-t border-[var(--hairline)] pt-5 sm:mt-6 sm:space-y-2.5">
                  {featureDetail.features.slice(0, 4).map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[13px] text-brand-muted">
                      <span
                        className="mt-1.5 size-1 shrink-0 rounded-full bg-brand-primary/70"
                        aria-hidden="true"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              ) : null}

              <Link
                href={feature.href}
                className="mt-auto inline-flex min-h-11 items-center gap-2 pt-5 text-sm font-semibold text-brand-primary sm:pt-6"
              >
                Explore {feature.title}
                <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </Spotlight>
          </StaggerItem>

          {rest.map((service, index) => (
            <StaggerItem
              key={service.id}
              className={cn("h-full", SPANS[index + 1] ?? "lg:col-span-2")}
            >
              <Spotlight className="panel group flex h-full flex-col p-4 sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--hairline)] bg-brand-primary/[0.06] text-brand-primary">
                    <ServiceIcon name={service.icon} className="size-5" />
                  </div>
                  <span className="mono-label">{String(index + 2).padStart(2, "0")}</span>
                </div>

                <h3 className="mt-4 text-base font-semibold sm:text-lg">{service.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {service.description}
                </p>

                <Link
                  href={service.href}
                  className="mt-auto inline-flex min-h-11 items-center gap-1.5 pt-4 text-[13px] font-semibold text-brand-primary/90 transition-colors hover:text-brand-primary sm:pt-5"
                >
                  Learn more
                  <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </Spotlight>
            </StaggerItem>
          ))}
        </StaggerGroup>

        {/* Full catalogue — many solutions at a glance */}
        <div className="mx-auto mt-10 max-w-6xl sm:mt-12">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="mono-label">Full catalogue</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {SOLUTION_CATALOG.length} solutions — tap any one to jump deeper.
              </p>
            </div>
            <Button asChild size="sm" variant="outline" className="rounded-full">
              <Link href="/services">View all services</Link>
            </Button>
          </div>
          <StaggerGroup stagger={0.03} className="flex flex-wrap gap-2">
            {SOLUTION_CATALOG.map((item) => (
              <StaggerItem key={item.id}>
                <Link
                  href={item.href}
                  className="inline-flex min-h-10 items-center rounded-full border border-[var(--hairline)] bg-brand-card/60 px-3.5 text-[13px] text-brand-muted transition-colors hover:border-brand-primary/35 hover:text-brand-primary"
                >
                  {item.label}
                </Link>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </div>
    </section>
  );
}

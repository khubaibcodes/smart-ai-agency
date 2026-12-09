"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CircuitBoard } from "lucide-react";
import { SYSTEM_FLOW } from "@/lib/constants";
import type { IconName } from "@/lib/types";
import { SPRING_ENTRANCE, StaggerGroup, StaggerItem } from "@/components/ui/motion-primitives";
import SectionBadge from "@/components/ui/section-badge";
import SectionHeader from "@/components/ui/section-header";
import { ServiceIcon } from "@/components/ui/service-icon";
import { cn } from "@/lib/utils";

/**
 * User-friendly system map: channels → Smart AI → business tools.
 *
 * Desktop: three columns with animated packet lines between them.
 * Mobile: stacked columns with a vertical flow so the story still reads
 * top-to-bottom without a cramped SVG.
 */
export default function SystemFlowSection() {
  const reduced = useReducedMotion();

  return (
    <section
      id="system"
      className="section-cv section-padding scroll-mt-[var(--navbar-h)] border-y border-border bg-brand-bg-2"
    >
      <div className="container-site">
        <SectionHeader
          badge={
            <SectionBadge>
              <CircuitBoard className="size-4" />
              {SYSTEM_FLOW.badge}
            </SectionBadge>
          }
          title={
            <>
              {SYSTEM_FLOW.titleLead}{" "}
              <span className="gradient-text">{SYSTEM_FLOW.titleAccent}</span>
            </>
          }
          subtitle={SYSTEM_FLOW.subtitle}
        />

        {/* Desktop / tablet flow */}
        <motion.div
          className="mx-auto hidden max-w-6xl md:block"
          initial={false}
          whileInView="visible"
          viewport={{ once: true, amount: 0.35 }}
        >
          <div className="panel relative overflow-hidden p-6 lg:p-8">
            <div className="grid items-center gap-4 lg:grid-cols-[1fr_auto_1.15fr_auto_1fr] lg:gap-3">
              <FlowColumn
                title="Customers reach you"
                nodes={[...SYSTEM_FLOW.channels]}
                reduced={!!reduced}
                delayBase={0}
              />

              <FlowConnector reduced={!!reduced} delay={0.25} className="hidden lg:flex" />

              <motion.div
                variants={
                  reduced
                    ? undefined
                    : {
                        visible: {
                          opacity: 1,
                          scale: 1,
                          transition: { ...SPRING_ENTRANCE, delay: 0.2 },
                        },
                      }
                }
                style={reduced ? undefined : { opacity: 0, scale: 0.94 }}
                className="relative mx-auto w-full max-w-sm"
              >
                <div className="conic-ring rounded-2xl p-px">
                  <div className="rounded-2xl bg-brand-card px-6 py-8 text-center">
                    <span className="mono-label text-brand-primary">Core</span>
                    <p className="mt-3 text-2xl font-bold tracking-[-0.02em]">
                      {SYSTEM_FLOW.core.label}
                    </p>
                    <p className="mt-2 font-mono text-[11px] tracking-wide text-brand-dim">
                      {SYSTEM_FLOW.core.sublabel}
                    </p>
                    <div className="mt-5 flex items-center justify-center gap-2">
                      {SYSTEM_FLOW.steps.map((step) => (
                        <span
                          key={step.title}
                          className="rounded-full border border-[var(--hairline)] bg-brand-bg/60 px-2.5 py-1 text-[10px] font-medium text-brand-muted"
                        >
                          {step.title}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>

              <FlowConnector reduced={!!reduced} delay={0.45} className="hidden lg:flex" />

              <FlowColumn
                title="Your business tools"
                nodes={[...SYSTEM_FLOW.systems]}
                reduced={!!reduced}
                delayBase={0.35}
              />
            </div>

            {/* Mobile-width within md: show connectors as arrows between stacked blocks */}
            <div className="mt-4 flex items-center justify-center gap-2 text-brand-dim lg:hidden">
              <ArrowRight className="size-4 rotate-90" aria-hidden="true" />
              <span className="mono-label">Data flows both ways</span>
              <ArrowRight className="size-4 rotate-90" aria-hidden="true" />
            </div>
          </div>
        </motion.div>

        {/* Phone: vertical story */}
        <div className="mx-auto max-w-md space-y-3 md:hidden">
          <MobileGroup title="Customers reach you" nodes={[...SYSTEM_FLOW.channels]} />
          <div className="flex justify-center py-1" aria-hidden="true">
            <ArrowRight className="size-4 rotate-90 text-brand-primary/70" />
          </div>
          <div className="panel border-brand-primary/25 p-5 text-center">
            <span className="mono-label text-brand-primary">Core</span>
            <p className="mt-2 text-xl font-bold">{SYSTEM_FLOW.core.label}</p>
            <p className="mt-1 font-mono text-[11px] text-brand-dim">
              {SYSTEM_FLOW.core.sublabel}
            </p>
          </div>
          <div className="flex justify-center py-1" aria-hidden="true">
            <ArrowRight className="size-4 rotate-90 text-brand-primary/70" />
          </div>
          <MobileGroup title="Your business tools" nodes={[...SYSTEM_FLOW.systems]} />
        </div>

        <StaggerGroup className="mx-auto mt-10 grid max-w-4xl gap-3 sm:grid-cols-3">
          {SYSTEM_FLOW.steps.map((step, index) => (
            <StaggerItem key={step.title}>
              <div className="panel h-full p-5">
                <span className="mono-label">{String(index + 1).padStart(2, "0")}</span>
                <h3 className="mt-2 text-base font-semibold">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {step.body}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}

function FlowColumn({
  title,
  nodes,
  reduced,
  delayBase,
}: {
  title: string;
  nodes: { id: string; label: string; icon: IconName }[];
  reduced: boolean;
  delayBase: number;
}) {
  return (
    <div>
      <p className="mb-3 text-center mono-label lg:text-left">{title}</p>
      <ul className="grid grid-cols-2 gap-2.5">
        {nodes.map((node, index) => (
          <motion.li
            key={node.id}
            variants={
              reduced
                ? undefined
                : {
                    visible: {
                      opacity: 1,
                      y: 0,
                      transition: { ...SPRING_ENTRANCE, delay: delayBase + index * 0.06 },
                    },
                  }
            }
            style={reduced ? undefined : { opacity: 0, y: 12 }}
            className="panel flex items-center gap-2.5 px-3 py-3"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-brand-primary/20 bg-brand-primary/[0.08] text-brand-primary">
              <ServiceIcon name={node.icon} className="size-3.5" />
            </span>
            <span className="text-sm font-medium leading-tight">{node.label}</span>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

function FlowConnector({
  reduced,
  delay,
  className,
}: {
  reduced: boolean;
  delay: number;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-2", className)} aria-hidden="true">
      <motion.div
        className="flow-packet h-px w-10 bg-gradient-to-r from-transparent via-brand-primary to-transparent lg:w-14"
        variants={
          reduced
            ? undefined
            : {
                visible: {
                  opacity: 1,
                  scaleX: 1,
                  transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
                },
              }
        }
        style={reduced ? undefined : { opacity: 0, scaleX: 0.4 }}
      />
      <ArrowRight className="size-4 text-brand-primary/80" />
    </div>
  );
}

function MobileGroup({
  title,
  nodes,
}: {
  title: string;
  nodes: { id: string; label: string; icon: IconName }[];
}) {
  return (
    <div>
      <p className="mb-2 mono-label">{title}</p>
      <ul className="grid grid-cols-2 gap-2">
        {nodes.map((node) => (
          <li key={node.id} className="panel flex items-center gap-2 px-3 py-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-brand-primary/20 bg-brand-primary/[0.08] text-brand-primary">
              <ServiceIcon name={node.icon} className="size-3.5" />
            </span>
            <span className="text-sm font-medium">{node.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

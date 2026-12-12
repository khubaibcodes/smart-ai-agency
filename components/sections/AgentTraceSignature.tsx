"use client";

import { useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { AGENT_TRACES } from "@/lib/constants";
import type { AgentTrace } from "@/lib/types";
import SectionBadge from "@/components/ui/section-badge";
import SectionHeader from "@/components/ui/section-header";
import { Activity } from "lucide-react";

/**
 * Signature move — scroll + pointer reactive agent trace.
 * Peak of the feeling curve: watch RAG / Voice / Booking steps travel live.
 */
const TRACES = AGENT_TRACES.slice(0, 3);

export default function AgentTraceSignature() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.35);
  const smx = useSpring(mx, { stiffness: 120, damping: 24 });
  const smy = useSpring(my, { stiffness: 120, damping: 24 });
  const spotlight = useMotionTemplate`radial-gradient(520px circle at ${smx}px ${smy}px, rgba(217,161,91,0.16), transparent 55%)`;

  const packet = useTransform(scrollYProgress, [0.15, 0.75], ["0%", "100%"]);
  const lineDraw = useTransform(scrollYProgress, [0.1, 0.55], [0, 1]);

  return (
    <section
      ref={ref}
      id="agent-trace"
      className="section-cv relative overflow-hidden border-y border-border bg-[#0c0c11] section-padding"
      onPointerMove={(event) => {
        if (reduced) return;
        const rect = ref.current?.getBoundingClientRect();
        if (!rect) return;
        mx.set(event.clientX - rect.left);
        my.set(event.clientY - rect.top);
      }}
    >
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={reduced ? undefined : { background: spotlight }}
        aria-hidden="true"
      />

      <div className="container-site relative">
        <SectionHeader
          badge={
            <SectionBadge>
              <Activity className="size-4" />
              Live agent path
            </SectionBadge>
          }
          title={
            <>
              Watch the work <span className="gradient-text">move</span>
            </>
          }
          subtitle="Scroll or move the pointer. Each agent — RAG, Voice, Booking — runs the same clear path: take it in, decide, act."
        />

        <div className="relative mx-auto mt-4 max-w-5xl">
          <div
            className="absolute left-[11%] right-[11%] top-[4.75rem] hidden h-px bg-white/[0.06] md:block"
            aria-hidden="true"
          >
            <motion.div
              className="absolute inset-y-0 left-0 origin-left bg-brand-primary/70"
              style={reduced ? { scaleX: 1 } : { scaleX: lineDraw }}
            />
            <motion.div
              className="absolute top-1/2 size-2.5 -translate-y-1/2 rounded-full bg-brand-primary shadow-[0_0_18px_rgba(217,161,91,0.55)]"
              style={reduced ? { left: "100%" } : { left: packet }}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-3 md:gap-5">
            {TRACES.map((trace, index) => (
              <TraceCard
                key={trace.id}
                trace={trace}
                index={index}
                scrollYProgress={scrollYProgress}
                reduced={!!reduced}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function TraceCard({
  trace,
  index,
  scrollYProgress,
  reduced,
}: {
  trace: AgentTrace;
  index: number;
  scrollYProgress: MotionValue<number>;
  reduced: boolean;
}) {
  const reveal = useTransform(
    scrollYProgress,
    [0.12 + index * 0.12, 0.28 + index * 0.12],
    [0, 1],
  );
  const y = useTransform(reveal, [0, 1], [28, 0]);

  return (
    <motion.article
      className="panel depth-card relative overflow-hidden p-5 sm:p-6"
      style={reduced ? undefined : { opacity: reveal, y }}
    >
      <span className="mono-label">
        {String(index + 1).padStart(2, "0")} · {trace.label}
      </span>
      <p className="mt-3 text-sm font-medium leading-snug text-[var(--brand-text)]">{trace.query}</p>
      <ol className="mt-5 space-y-2.5 border-t border-[var(--hairline)] pt-4">
        {trace.steps.map((step, stepIndex) => (
          <li
            key={`${trace.id}-${step.tool}`}
            className="flex items-start justify-between gap-3 font-mono text-[11px] text-brand-muted"
          >
            <span>
              <span className="text-brand-primary/80">{step.tool}</span>
              <span className="text-brand-dim"> · {step.detail}</span>
            </span>
            <span className="shrink-0 tabular-nums text-brand-dim">
              {step.ms + stepIndex * 20}ms
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-[13px] leading-relaxed text-brand-muted">{trace.answer}</p>
    </motion.article>
  );
}

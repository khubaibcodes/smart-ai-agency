"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import { HERO_STATS, HOME_HERO } from "@/lib/constants";
import AnimatedStat from "@/components/ui/animated-stat";
import KineticText from "@/components/ui/kinetic-text";
import { Magnetic } from "@/components/ui/motion-primitives";
import { Button } from "@/components/ui/button";

/**
 * Dimensional photographic hero — five planes, shared scroll progress,
 * restrained pointer parallax. Headline stays semantic HTML above atmosphere.
 */
const LAYERS = [
  { src: "/images/hero-layers/hero-01-background.jpg", alt: "", depth: 0.12, z: 1, blend: "normal" as const, opacity: 1 },
  { src: "/images/hero-layers/hero-02-midground-desk.jpg", alt: "", depth: 0.28, z: 2, blend: "lighten" as const, opacity: 0.88 },
  { src: "/images/hero-layers/hero-03-subject.jpg", alt: "", depth: 0.48, z: 3, blend: "normal" as const, opacity: 0.92 },
  { src: "/images/hero-layers/hero-04-atmosphere.jpg", alt: "", depth: 0.62, z: 4, blend: "screen" as const, opacity: 0.55 },
  { src: "/images/hero-layers/hero-05-foreground.jpg", alt: "", depth: 0.85, z: 5, blend: "screen" as const, opacity: 0.7 },
];

export default function CinematicHero() {
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLElement>(null);
  const [finePointer, setFinePointer] = useState(false);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start start", "end start"],
  });

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spx = useSpring(px, { stiffness: 90, damping: 22, mass: 0.6 });
  const spy = useSpring(py, { stiffness: 90, damping: 22, mass: 0.6 });

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFinePointer(mq.matches && !reduced);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [reduced]);

  return (
    <section
      ref={stageRef}
      id="home"
      className="cinematic-hero relative flex min-h-[calc(100vh-var(--navbar-h))] items-center overflow-hidden pt-[var(--navbar-h)]"
      onPointerMove={(event) => {
        if (!finePointer || !stageRef.current) return;
        const rect = stageRef.current.getBoundingClientRect();
        px.set(((event.clientX - rect.left) / rect.width - 0.5) * 2);
        py.set(((event.clientY - rect.top) / rect.height - 0.5) * 2);
      }}
      onPointerLeave={() => {
        px.set(0);
        py.set(0);
      }}
    >
      {/* Layer stack */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {LAYERS.map((layer) => (
          <ParallaxPlane
            key={layer.src}
            {...layer}
            scrollYProgress={scrollYProgress}
            pointerX={spx}
            pointerY={spy}
            reduced={!!reduced}
            finePointer={finePointer}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F0F14]/92 via-[#0F0F14]/55 to-[#0F0F14]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F0F14] via-transparent to-[#0F0F14]/40" />
      </div>

      <div className="container-site relative z-20 py-14 md:py-20">
        <div className="max-w-2xl text-center lg:text-left">
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="mono-label">
              <span
                className="mr-2.5 inline-block size-1.5 rounded-full bg-brand-primary align-middle"
                aria-hidden="true"
              />
              {HOME_HERO.eyebrow}
            </span>
          </motion.div>

          <h1 className="mt-7 text-[2.6rem] font-bold leading-[1.05] tracking-[-0.035em] text-[var(--brand-text)] sm:text-5xl md:text-6xl lg:text-[4.25rem]">
            {HOME_HERO.headline.map((line, index) => (
              <span key={line} className="block">
                <KineticText
                  text={line}
                  delay={0.12 + index * 0.08}
                  highlight={
                    index === HOME_HERO.headline.length - 1 ? [line.toLowerCase()] : undefined
                  }
                />
              </span>
            ))}
          </h1>

          <motion.p
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="mx-auto mt-6 max-w-xl text-[15px] leading-relaxed text-brand-muted md:text-lg md:leading-8 lg:mx-0"
          >
            {HOME_HERO.subtitle}
          </motion.p>

          <motion.div
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4 lg:justify-start"
          >
            <Magnetic>
              <Button asChild size="lg" className="group min-w-[180px] rounded-full">
                <Link href={HOME_HERO.primaryCta.href}>
                  {HOME_HERO.primaryCta.label}
                  <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </Link>
              </Button>
            </Magnetic>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="min-w-[180px] rounded-full border-white/15 bg-transparent hover:border-brand-primary/40 hover:bg-brand-primary/[0.06]"
            >
              <Link href={HOME_HERO.secondaryCta.href}>{HOME_HERO.secondaryCta.label}</Link>
            </Button>
          </motion.div>

          <motion.div
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.58, duration: 0.6 }}
            className="mt-11"
          >
            <div className="hero-stats-bar depth-stage mx-auto flex max-w-lg flex-col items-center gap-6 sm:flex-row sm:justify-center sm:gap-0 lg:mx-0">
              {HERO_STATS.map((stat, index) => (
                <div key={stat.label} className="flex items-center gap-6 sm:gap-0">
                  {index > 0 && (
                    <div
                      className="hidden h-10 w-px bg-gradient-to-b from-transparent via-border to-transparent sm:block"
                      aria-hidden="true"
                    />
                  )}
                  <AnimatedStat {...stat} index={index} compact />
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      <div className="absolute bottom-7 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex">
        <span className="mono-label">Scroll</span>
        <ChevronDown className="size-4 animate-bounce text-brand-dim opacity-60" aria-hidden="true" />
      </div>
    </section>
  );
}

function ParallaxPlane({
  src,
  depth,
  z,
  blend,
  opacity,
  scrollYProgress,
  pointerX,
  pointerY,
  reduced,
  finePointer,
}: {
  src: string;
  depth: number;
  z: number;
  blend: "normal" | "screen" | "lighten";
  opacity: number;
  scrollYProgress: ReturnType<typeof useScroll>["scrollYProgress"];
  pointerX: ReturnType<typeof useSpring>;
  pointerY: ReturnType<typeof useSpring>;
  reduced: boolean;
  finePointer: boolean;
}) {
  const y = useTransform(scrollYProgress, [0, 1], ["0%", `${depth * 28}%`]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1 + depth * 0.08]);
  const ox = useTransform(pointerX, (v) => (finePointer && !reduced ? v * depth * 18 : 0));
  const oy = useTransform(pointerY, (v) => (finePointer && !reduced ? v * depth * 12 : 0));

  return (
    <motion.div
      className="absolute inset-[-8%] will-change-transform"
      style={{
        zIndex: z,
        y: reduced ? 0 : y,
        scale: reduced ? 1 : scale,
        x: ox,
        mixBlendMode: blend,
        opacity,
      }}
    >
      <motion.div className="relative size-full" style={{ y: oy }}>
        <Image
          src={src}
          alt=""
          fill
          priority={z <= 3}
          sizes="100vw"
          className="object-cover"
          quality={82}
        />
      </motion.div>
    </motion.div>
  );
}

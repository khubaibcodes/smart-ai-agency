"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

export default function ExampleCarousel({ children }: { children: ReactNode }) {
  const slides = Children.toArray(children);
  const count = slides.length;
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [touching, setTouching] = useState(false);
  const wall = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(motion.matches);
    update();
    motion.addEventListener("change", update);
    let inView = false;
    const sync = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.4;
        sync();
      },
      { threshold: 0.4 },
    );
    observer.observe(wall.current!);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", update);
    };
  }, []);

  const running = visible && !paused && !hover && !touching && !reduced;
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(
      () => setCurrent((i) => (i + 1) % count),
      6500,
    );
    return () => window.clearInterval(timer);
  }, [running, count]);

  function step(direction: number) {
    setPaused(true);
    setCurrent((i) => (i + direction + count) % count);
  }

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label="Business examples"
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          step(event.key === "ArrowRight" ? 1 : -1);
        }
      }}
      onFocus={(event) => {
        if (event.target.matches(":focus-visible")) setPaused(true);
      }}
    >
      <div
        ref={wall}
        className="example-wall"
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") setHover(true);
        }}
        onPointerLeave={() => setHover(false)}
        onTouchStart={(e) => {
          const t = e.touches[0];
          start.current =
            e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
          setTouching(true);
        }}
        onTouchCancel={() => {
          start.current = null;
          setTouching(false);
        }}
        onTouchEnd={(e) => {
          setTouching(false);
          if (!start.current) return;
          const t = e.changedTouches[0];
          const dx = t.clientX - start.current.x,
            dy = t.clientY - start.current.y;
          start.current = null;
          if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy) * 1.4)
            step(dx < 0 ? 1 : -1);
        }}
      >
        {slides.map((slide, i) => {
          // Wrap positions around the centre so the last-to-first transition is one step.
          const half = Math.floor(count / 2);
          const offset = ((i - current + count + half) % count) - half;
          return (
            <div
              key={i}
              className="example-slide"
              data-offset={Math.max(-2, Math.min(2, offset))}
              aria-hidden={offset !== 0}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
            >
              {slide}
            </div>
          );
        })}
      </div>
      <div className="example-controls">
        <button
          type="button"
          aria-label="Previous example"
          onClick={() => step(-1)}
        >
          <ChevronLeft />
        </button>
        <span aria-live={running ? "off" : "polite"} aria-atomic="true">
          {current + 1} / {count}
        </span>
        <button type="button" aria-label="Next example" onClick={() => step(1)}>
          <ChevronRight />
        </button>
        {!reduced && (
          <button
            className="example-play"
            type="button"
            aria-label={paused ? "Resume slideshow" : "Pause slideshow"}
            onClick={() => setPaused((value) => !value)}
          >
            {paused ? <Play size={17} /> : <Pause size={17} />}
          </button>
        )}
      </div>
    </div>
  );
}

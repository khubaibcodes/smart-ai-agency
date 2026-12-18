"use client";

import { useEffect, useState, type PointerEvent } from "react";
import Image from "next/image";
import { STORY_BEATS } from "@/lib/constants/storyImages";

const SLIDE_MS = 5200;

/**
 * Reception-style slide: one picture, and only the open line explains itself.
 * The other lines stay quiet until they are selected.
 */
export default function HomeStoryGallery() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = STORY_BEATS.length;

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, SLIDE_MS);
    return () => window.clearInterval(id);
  }, [paused, index, count]);

  function go(next: number) {
    setIndex((next + count) % count);
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const start = Number(event.currentTarget.dataset.x ?? "0");
    const delta = event.clientX - start;
    if (delta > 48) go(index - 1);
    else if (delta < -48) go(index + 1);
  }

  return (
    <section
      id="while-you-work"
      className="scroll-mt-[var(--navbar-h)] bg-brand-bg-2 bg-[linear-gradient(180deg,#EEF4FC_0%,#F7FAFF_100%)] py-16 md:py-24"
      aria-labelledby="story-gallery-heading"
      aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <div className="container-site">
        <h2
          id="story-gallery-heading"
          className="max-w-xl text-3xl font-bold tracking-[-0.035em] text-[var(--brand-text)] md:text-[2.6rem] md:leading-[1.08]"
        >
          Your hands are full. The phone still rings.
        </h2>

        <div className="mt-10 grid items-center gap-8 lg:mt-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(16rem,0.9fr)] lg:gap-16 xl:gap-24">
          <div className="min-w-0">
            <div
              className="overflow-hidden rounded-[1.75rem]"
              onPointerDown={(event) => {
                event.currentTarget.dataset.x = String(event.clientX);
              }}
              onPointerUp={onPointerUp}
            >
              <div
                className="flex transition-transform duration-500 ease-out motion-reduce:transition-none"
                style={{ transform: `translateX(-${index * 100}%)` }}
              >
                {STORY_BEATS.map((item) => (
                  <figure key={item.src} className="w-full shrink-0">
                    <Image
                      src={item.src}
                      alt={item.alt}
                      width={1200}
                      height={675}
                      sizes="(max-width: 1024px) 100vw, 640px"
                      unoptimized
                      className="aspect-[4/3] w-full object-cover object-top"
                    />
                  </figure>
                ))}
              </div>
            </div>

            <div className="mt-5 flex items-center justify-center gap-2" role="tablist" aria-label="Story scenes">
              {STORY_BEATS.map((item, itemIndex) => {
                const selected = itemIndex === index;
                return (
                  <button
                    key={item.src}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-label={item.label}
                    onClick={() => go(itemIndex)}
                    className={
                      selected
                        ? "h-1.5 w-6 rounded-full bg-[var(--brand-text)]"
                        : "size-1.5 rounded-full bg-[var(--brand-text)]/25 hover:bg-[var(--brand-text)]/50"
                    }
                  />
                );
              })}
            </div>
          </div>

          <ul className="min-w-0">
            {STORY_BEATS.map((item, itemIndex) => {
              const selected = itemIndex === index;
              return (
                <li key={item.src}>
                  <button
                    type="button"
                    onClick={() => go(itemIndex)}
                    aria-expanded={selected}
                    className="w-full rounded-xl px-1 py-3 text-left"
                  >
                    <span
                      className={
                        selected
                          ? "block text-lg font-semibold tracking-[-0.02em] text-[var(--brand-text)] md:text-xl"
                          : "block text-lg text-[#9AA6B8] transition-colors hover:text-[var(--brand-text)] md:text-xl"
                      }
                    >
                      {item.line}
                    </span>
                    {selected ? (
                      <span className="mt-2 block max-w-md text-sm leading-relaxed text-muted-foreground md:text-[15px]">
                        {item.note}
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

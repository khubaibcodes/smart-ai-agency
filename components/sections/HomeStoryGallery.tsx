import Image from "next/image";
import { STORY_BEATS } from "@/lib/constants/storyImages";

/**
 * Compact proof list. A small scene on the left, the outcome on the right.
 * Photos stay thumbnail-sized so the page never becomes a stack of posters.
 */
export default function HomeStoryGallery() {
  return (
    <section
      id="while-you-work"
      className="scroll-mt-[var(--navbar-h)] border-y border-border bg-brand-bg py-12 md:py-16"
      aria-labelledby="story-gallery-heading"
    >
      <div className="container-site">
        <header className="mx-auto max-w-2xl text-center">
          <p className="mono-label">While you work</p>
          <h2
            id="story-gallery-heading"
            className="mt-3 text-2xl font-bold tracking-[-0.03em] md:text-4xl md:leading-[1.1]"
          >
            Your hands are full. The phone still rings.
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground md:text-base">
            Sara answers, books the job, and sends the confirmation.
          </p>
        </header>

        <ol className="mx-auto mt-8 max-w-3xl divide-y divide-[var(--hairline)] overflow-hidden rounded-2xl border border-[var(--hairline)] bg-card shadow-[0_16px_40px_-28px_rgba(24,76,203,0.45)]">
          {STORY_BEATS.map((beat) => (
            <li key={beat.src} className="flex items-center gap-4 px-4 py-4 sm:gap-6 sm:px-5">
              <figure className="w-44 shrink-0 overflow-hidden rounded-xl border border-[var(--hairline)] bg-muted sm:w-60 md:w-72">
                <Image
                  src={beat.src}
                  alt={beat.alt}
                  width={640}
                  height={360}
                  sizes="(max-width: 640px) 176px, (max-width: 768px) 240px, 288px"
                  className="h-auto w-full"
                />
              </figure>
              <div className="min-w-0 text-left">
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-brand-primary">
                  {beat.label}
                </p>
                <h3 className="mt-1 text-base font-semibold tracking-[-0.02em] text-[var(--brand-text)] md:text-lg">
                  {beat.line}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{beat.note}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

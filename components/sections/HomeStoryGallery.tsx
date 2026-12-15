import Image from "next/image";
import { STORY_BEATS } from "@/lib/constants/storyImages";

/**
 * Centered story sequence — one beat, one photo.
 * Inspired by Reception.ai's "every call gets answered" moments:
 * the problem is visible, the line is short, the picture does the rest.
 */
export default function HomeStoryGallery() {
  return (
    <section
      id="while-you-work"
      className="scroll-mt-[var(--navbar-h)] border-y border-border bg-brand-bg py-16 md:py-24"
      aria-labelledby="story-gallery-heading"
    >
      <div className="container-site">
        <header className="mx-auto max-w-2xl text-center">
          <p className="mono-label">The call you can’t take</p>
          <h2
            id="story-gallery-heading"
            className="mt-3 text-3xl font-bold tracking-[-0.03em] md:text-5xl md:leading-[1.05]"
          >
            Your hands are full. The phone still rings.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
            Sara answers, books the job, and sends the confirmation — you stay with the work.
          </p>
        </header>

        <ol className="mx-auto mt-14 max-w-3xl space-y-16 md:mt-20 md:space-y-24">
          {STORY_BEATS.map((beat, index) => (
            <li key={beat.src} className="text-center">
              {index === 6 ? (
                <p className="mb-10 text-lg font-semibold tracking-[-0.02em] text-[var(--brand-text)] md:mb-14 md:text-2xl">
                  Then the lights go off. The phone still answers.
                </p>
              ) : null}
              {index === 7 ? (
                <p className="mb-10 text-lg font-semibold tracking-[-0.02em] text-[var(--brand-text)] md:mb-14 md:text-2xl">
                  And the calls you don’t want never get through.
                </p>
              ) : null}
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-brand-primary">
                {String(index + 1).padStart(2, "0")} · {beat.label}
              </p>
              <h3 className="mx-auto mt-3 max-w-lg text-xl font-semibold tracking-[-0.02em] text-[var(--brand-text)] md:text-2xl">
                {beat.line}
              </h3>
              <figure className="mt-6 overflow-hidden rounded-3xl border border-[var(--hairline)] bg-card shadow-[0_24px_60px_-32px_rgba(24,76,203,0.35)]">
                <Image
                  src={beat.src}
                  alt={beat.alt}
                  width={1600}
                  height={900}
                  sizes="(max-width: 768px) 100vw, 768px"
                  className="h-auto w-full"
                />
              </figure>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

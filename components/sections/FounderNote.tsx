import Link from "next/link";
import { FOUNDER_NOTE, TEAM_MEMBERS } from "@/lib/constants/content";

/**
 * A note from the founder. Initials stand in until there is a real, recent
 * photo. Never use a stock or generated one here.
 */
export default function FounderNote() {
  const founder = TEAM_MEMBERS[0];
  return (
    <section className="py-12 md:py-16" aria-labelledby="founder-note">
      <div className="container-site">
        <div className="mx-auto max-w-3xl">
          <h2
            id="founder-note"
            className="text-2xl font-bold tracking-[-0.03em] md:text-3xl"
          >
            {FOUNDER_NOTE.greeting}
          </h2>
          <div className="mt-5 space-y-4 text-lg leading-relaxed text-slate-700">
            {FOUNDER_NOTE.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
          <div className="mt-7 flex items-center gap-4">
            <span
              aria-hidden="true"
              className="flex size-14 shrink-0 items-center justify-center rounded-full bg-brand-primary/15 text-lg font-bold text-brand-primary"
            >
              {founder.initials}
            </span>
            <p>
              <b className="block">{founder.name}, founder</b>
              <Link
                href="/about"
                className="inline-flex min-h-11 items-center font-semibold text-blue-700 underline-offset-4 hover:underline"
              >
                Meet the two of us →
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

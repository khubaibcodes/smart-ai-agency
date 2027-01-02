import { Check, Clock } from "lucide-react";
import { SARA_SCOPE } from "@/lib/constants/content";

/** What Sara does now, next to what she doesn't do yet. */
export default function PilotScope() {
  return (
    <section
      id="what-sara-does"
      className="scroll-mt-[var(--navbar-h)] py-12 md:py-16"
      aria-labelledby="scope-heading"
    >
      <div className="container-site">
        <div className="mx-auto max-w-4xl">
          <h2
            id="scope-heading"
            className="text-center text-2xl font-bold tracking-[-0.03em] md:text-3xl"
          >
            {SARA_SCOPE.title}
          </h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <div className="rounded-3xl border border-brand-primary/25 bg-white p-6 md:p-8">
              <h3 className="text-lg font-bold">In the pilot</h3>
              <ul className="mt-4 space-y-3">
                {SARA_SCOPE.now.map((item) => (
                  <li key={item} className="flex gap-3 leading-relaxed">
                    <Check
                      className="mt-1 size-4 shrink-0 text-brand-primary"
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl border border-border bg-slate-50 p-6 md:p-8">
              <h3 className="text-lg font-bold">Not yet</h3>
              <ul className="mt-4 space-y-3 text-muted-foreground">
                {SARA_SCOPE.later.map((item) => (
                  <li key={item} className="flex gap-3 leading-relaxed">
                    <Clock className="mt-1 size-4 shrink-0" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-5 border-t border-border pt-5 text-sm leading-relaxed">
                {SARA_SCOPE.note}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

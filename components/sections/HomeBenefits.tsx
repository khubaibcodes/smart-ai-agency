import { CheckCircle2, CalendarCheck, MessageSquare } from "lucide-react";
import { HOME_SHORT } from "@/lib/constants/saraDemo";

const ICONS = [CheckCircle2, CalendarCheck, MessageSquare];

export default function HomeBenefits() {
  return (
    <section className="bg-[linear-gradient(180deg,#F7FAFF_0%,#FFFFFF_45%,#F7FAFF_100%)] py-16 sm:py-20 md:py-24">
      <div className="container-site">
        <p className="text-center mono-label">Why businesses switch</p>
        <h2 className="mx-auto mt-3 max-w-lg text-center text-2xl font-bold tracking-[-0.03em] md:text-3xl">
          Three things Sara does every night
        </h2>
        <div className="mx-auto mt-8 grid max-w-5xl gap-4 sm:mt-10 sm:grid-cols-3">
          {HOME_SHORT.benefits.map((item, index) => {
            const Icon = ICONS[index] ?? CheckCircle2;
            return (
              <article
                key={item.title}
                className="panel depth-card group relative overflow-hidden bg-card p-5 text-center transition-colors hover:border-brand-primary/30 sm:p-6 sm:text-left"
              >
                <div
                  className="pointer-events-none absolute -right-8 -top-8 size-28 rounded-full bg-accent/40 blur-2xl transition-opacity group-hover:opacity-100"
                  aria-hidden="true"
                />
                <span className="relative mx-auto flex size-11 items-center justify-center rounded-2xl border border-brand-primary/20 bg-brand-primary/[0.08] text-brand-primary sm:mx-0">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <p className="relative mt-4 mono-label">0{index + 1}</p>
                <h3 className="relative mt-2 text-lg font-semibold tracking-tight">{item.title}</h3>
                <p className="relative mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

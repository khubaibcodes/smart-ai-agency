import { CheckCircle2, CalendarCheck, MessageSquare } from "lucide-react";
import { HOME_SHORT } from "@/lib/constants/saraDemo";

const ICONS = [CheckCircle2, CalendarCheck, MessageSquare];

export default function HomeBenefits() {
  return (
    <section className="py-16 md:py-20">
      <div className="container-site">
        <div className="mx-auto grid max-w-5xl gap-4 sm:grid-cols-3">
          {HOME_SHORT.benefits.map((item, index) => {
            const Icon = ICONS[index] ?? CheckCircle2;
            return (
              <article key={item.title} className="panel depth-card p-6 text-center sm:text-left">
                <span className="mx-auto flex size-10 items-center justify-center rounded-xl border border-brand-primary/25 bg-brand-primary/[0.08] text-brand-primary sm:mx-0">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-semibold tracking-tight">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

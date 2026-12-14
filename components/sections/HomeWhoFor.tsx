import Link from "next/link";
import { Building2, Scissors, Stethoscope, Wrench } from "lucide-react";
import { HOME_SHORT } from "@/lib/constants/saraDemo";

const ICONS = [Stethoscope, Scissors, Wrench, Building2];

const HREFS = [
  "/industries/dental",
  "/industries/salons-gyms",
  "/industries/home-services",
  "/services/ai-receptionist",
] as const;

export default function HomeWhoFor() {
  return (
    <section className="relative overflow-hidden border-y border-border bg-brand-bg-2 py-14 md:py-16">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(165,223,255,0.35),transparent_60%)]"
        aria-hidden="true"
      />
      <div className="container-site relative">
        <p className="text-center mono-label">Who it’s for</p>
        <h2 className="mx-auto mt-3 max-w-md text-center text-2xl font-bold tracking-[-0.03em] md:text-3xl">
          Same agent. Your kind of business.
        </h2>
        <ul className="mx-auto mt-10 grid max-w-4xl gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {HOME_SHORT.whoFor.map((item, index) => {
            const Icon = ICONS[index] ?? Building2;
            const href = HREFS[index] ?? "/services";
            return (
              <li key={item.label}>
                <Link
                  href={href}
                  className="panel depth-card flex h-full flex-col items-center gap-3 px-4 py-5 text-center transition-colors hover:border-brand-primary/30"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl border border-brand-primary/20 bg-brand-primary/[0.08] text-brand-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{item.label}</p>
                    <p className="mt-1 text-xs leading-relaxed text-brand-dim">{item.line}</p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

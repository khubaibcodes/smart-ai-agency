import Link from "next/link";
import { Check } from "lucide-react";
import { createPageMetadata } from "@/lib/seo";
import { PRICING } from "@/lib/constants/pricing";
import PageHero from "@/components/sections/PageHero";
import CTASection from "@/components/sections/CTASection";
import SectionBadge from "@/components/ui/section-badge";
import { BreadcrumbSchema } from "@/components/ui/json-ld";

export const metadata = createPageMetadata({
  title: PRICING.title,
  description: PRICING.description,
  path: PRICING.path,
});

export default function PricingPage() {
  return (
    <>
      <BreadcrumbSchema trail={[{ name: "Pricing", path: PRICING.path }]} />
      <PageHero
        art="coins"
        action={["/contact#book", "Book a free call"]}
        badge={<SectionBadge>Sara pilot</SectionBadge>}
        title={PRICING.h1}
        description={PRICING.lead}
      />
      <section className="container-site py-12 md:py-16" aria-label="Sara’s price">
        <div className="mx-auto max-w-4xl">
          <div className="grid gap-5 md:grid-cols-2">
            {PRICING.plans.map((plan) => (
              <div
                key={plan.price}
                className="rounded-3xl border border-border bg-white p-6 shadow-sm md:p-8"
              >
                <h2>
                  <span className="block text-4xl font-bold tracking-[-0.03em] text-blue-700 md:text-5xl">
                    {plan.price}
                  </span>
                  <span className="mt-1 block text-lg font-semibold">
                    {plan.term}
                  </span>
                </h2>
                <ul className="mt-5 space-y-3">
                  {plan.points.map((point) => (
                    <li key={point} className="flex gap-3 leading-relaxed">
                      <Check
                        className="mt-1 size-4 shrink-0 text-brand-primary"
                        aria-hidden="true"
                      />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-6 rounded-2xl bg-blue-50 px-6 py-5 text-center font-semibold">
            {PRICING.pilot}
          </p>
        </div>
      </section>
      <section className="bg-white py-12 md:py-16">
        <div className="container-site">
          <div className="mx-auto max-w-3xl space-y-9">
            {PRICING.details.map((item) => (
              <div key={item.heading}>
                <h2 className="text-xl font-bold tracking-tight md:text-2xl">
                  {item.heading}
                </h2>
                <p className="mt-2 leading-relaxed text-muted-foreground">
                  {item.body}
                </p>
              </div>
            ))}
            <p className="flex flex-wrap gap-x-7 font-semibold text-blue-700">
              <Link
                className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
                href="/ai-receptionist-cost"
              >
                Compare AI receptionist prices in New Zealand →
              </Link>
              <Link
                className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
                href="/ai-receptionist-for-plumbers#missed-calls"
              >
                Work out what your missed calls cost →
              </Link>
            </p>
          </div>
        </div>
      </section>
      <CTASection />
    </>
  );
}

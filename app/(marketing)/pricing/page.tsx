import Link from "next/link";
import { createPageMetadata } from "@/lib/seo";
import { PRICING } from "@/lib/constants/pricing";
import PageHero from "@/components/sections/PageHero";
import HomePricing from "@/components/sections/HomePricing";
import CTASection from "@/components/sections/CTASection";
import SectionBadge from "@/components/ui/section-badge";
import { BreadcrumbSchema } from "@/components/ui/json-ld";

export const metadata = createPageMetadata({
  title: PRICING.title,
  description: PRICING.description,
  path: PRICING.path,
});

const LINKS = [
  ["/ai-receptionist-cost", "Compare AI receptionist prices in New Zealand"],
  ["/ai-receptionist-for-plumbers#missed-calls", "Work out what your missed calls cost"],
];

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
        points={PRICING.heroPoints}
      />
      <HomePricing links={false} />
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
              {LINKS.map(([href, label]) => (
                <Link
                  key={href}
                  className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
                  href={href}
                >
                  {label} →
                </Link>
              ))}
            </p>
          </div>
        </div>
      </section>
      <CTASection />
    </>
  );
}

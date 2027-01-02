import Link from "next/link";
import { createPageMetadata } from "@/lib/seo";
import { PRICING } from "@/lib/constants/pricing";
import HomePricing from "@/components/sections/HomePricing";
import "@/components/sections/studio.css";
import CTASection from "@/components/sections/CTASection";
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
      <header className="page-head">
        <div className="container-site">
          <h1>{PRICING.h1}</h1>
          <p>{PRICING.lead}</p>
        </div>
      </header>
      <HomePricing home={false} />
      <section className="home-section">
        <div className="container-site">
          <div className="details-list">
            {PRICING.details.map((item) => (
              <div key={item.heading}>
                <h2>{item.heading}</h2>
                <p>{item.body}</p>
              </div>
            ))}
            <p className="details-links">
              {LINKS.map(([href, label]) => (
                <Link key={href} className="text-link" href={href}>
                  {label}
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

import Link from "next/link";
import { Check } from "lucide-react";
import { HOME_PRICING } from "@/lib/constants/home";
import { PRICING } from "@/lib/constants/pricing";
import "./home.css";

/**
 * Sara's setup price and monthly price, side by side. Used on the home page
 * and on /pricing, so both always show the same numbers.
 */
export default function HomePricing({
  links = true,
}: {
  /** The pricing page has its own links further down. */
  links?: boolean;
}) {
  return (
    <section id="pricing" className="home-section" aria-labelledby="pricing-heading">
      <div className="container-site">
        <div className="home-section-head">
          <p className="home-eyebrow">{HOME_PRICING.eyebrow}</p>
          <h2 id="pricing-heading">{HOME_PRICING.heading}</h2>
          <p>{HOME_PRICING.lead}</p>
        </div>

        <div className="home-pricing-grid">
          {PRICING.plans.map((plan) => (
            <div className="price-panel" key={plan.price}>
              <h3>
                <strong className="price-amount">{plan.price}</strong> {plan.term}
              </h3>
              <ul className="price-points">
                {plan.points.map((point) => (
                  <li key={point}>
                    <Check aria-hidden="true" strokeWidth={3} />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="price-pilot">{PRICING.pilot}</p>
        {links ? (
          <div className="price-links">
            <Link className="btn-square btn-primary" href="/contact#book">
              Book a free call
            </Link>
            <Link className="btn-square btn-quiet" href="/pricing">
              How payment works
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}

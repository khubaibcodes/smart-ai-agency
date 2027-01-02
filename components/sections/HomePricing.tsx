import Link from "next/link";
import { HOME_PRICING } from "@/lib/constants/home";
import {
  MONTHLY_PRICE_NOTE,
  NEW_YEAR_OFFER,
  SETUP_BANDS,
  canShowOffer,
} from "@/lib/constants/pricing";
import NewYearOffer from "./NewYearOffer";
import "./home.css";

/**
 * Pricing block: the published setup bands, with the New Year offer panel
 * beside them. The panel renders only where `canShowOffer` allows (never on
 * production while the offer is a preview), unless `forceOffer` is set by the
 * noindex preview page.
 */
export default function HomePricing({
  forceOffer = false,
  headingLevel = "h2",
}: {
  forceOffer?: boolean;
  headingLevel?: "h1" | "h2";
}) {
  const showOffer = forceOffer || canShowOffer(NEW_YEAR_OFFER);
  const Heading = headingLevel;

  return (
    <section id="pricing" className="home-section" aria-labelledby="pricing-heading">
      <div className="container-site">
        <div className="home-section-head">
          <p className="home-eyebrow">{HOME_PRICING.eyebrow}</p>
          <Heading id="pricing-heading">{HOME_PRICING.heading}</Heading>
          <p>{HOME_PRICING.lead}</p>
        </div>

        <div className="home-pricing-grid" data-offer={showOffer}>
          <div className="price-panel">
            <h3>One-time setup in USD</h3>
            <div className="price-bands">
              {SETUP_BANDS.map((band) => (
                <Link
                  key={band.value}
                  href={`/contact?budget=${band.value}#enquiry`}
                >
                  <small>{band.name}</small>
                  <strong>{band.range}</strong>
                  <span>Request a quote</span>
                </Link>
              ))}
            </div>
            <h3 className="price-subhead">Monthly price</h3>
            <p className="price-note">{MONTHLY_PRICE_NOTE}</p>
            <div className="price-links">
              <Link className="btn-square btn-primary" href="/contact#book">
                Get a fixed quote
              </Link>
              <Link className="btn-square btn-quiet" href="/ai-receptionist-cost">
                Compare AI receptionist prices
              </Link>
            </div>
          </div>

          {showOffer ? <NewYearOffer offer={NEW_YEAR_OFFER} /> : null}
        </div>
      </div>
    </section>
  );
}

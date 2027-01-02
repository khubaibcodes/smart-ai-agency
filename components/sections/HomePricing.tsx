import Link from "next/link";
import { PRICING, SARA_OFFER, SARA_PLANS } from "@/lib/constants/pricing";
import "./home.css";

/**
 * The three plans as one rate card. Used on the home page and on /pricing, so
 * both always show the same numbers.
 */
export default function HomePricing({
  home = true,
}: {
  /** The pricing page has its own heading above and links below. */
  home?: boolean;
}) {
  return (
    <section
      id="pricing"
      className="home-section"
      aria-labelledby={home ? "pricing-heading" : undefined}
      aria-label={home ? undefined : "Plans"}
    >
      <div className="container-site">
        {home ? (
          <div className="home-section-head">
            <h2 id="pricing-heading">{PRICING.h1}</h2>
            <p>{PRICING.lead}</p>
          </div>
        ) : null}

        <div className="rates">
          <p className="rates-offer">
            <b>{PRICING.offer.heading}</b>
            <span>{PRICING.offer.body}</span>
          </p>
          {SARA_PLANS.map((plan) => (
            <article key={plan.id} data-main={plan.id === "missed-calls"}>
              <div className="rate-who">
                <h3>{plan.name}</h3>
                <p>{plan.who}</p>
              </div>
              <p className="rate-price">
                <strong>{plan.price.monthlyNow}</strong> a month
                <span>
                  for your first {SARA_OFFER.months} months, then {plan.price.monthly}
                </span>
              </p>
              <p className="rate-setup">
                <b>{plan.price.setupNow} to set up</b>
                <span>
                  {plan.price.setup} without the offer. You save {plan.price.saving} in your
                  first year.
                </span>
              </p>
              <ul>
                <li>
                  <b>{plan.minutes.toLocaleString("en-US")} minutes of calls a month</b>
                </li>
                {plan.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <Link
                className={`btn-square ${plan.id === "missed-calls" ? "btn-slip" : "btn-primary"}`}
                href="/contact#book"
                aria-label={`Talk to us about this plan: ${plan.name}`}
              >
                Talk to us about this
              </Link>
            </article>
          ))}
        </div>

        <div className="every-plan">
          <h3>{PRICING.every.heading}</h3>
          <ul>
            {PRICING.every.items.map((item) => (
              <li key={item} data-on="true">
                <i className="tick" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        {home ? (
          <Link className="text-link" href="/pricing">
            How you pay, and how the offer works
          </Link>
        ) : null}
      </div>
    </section>
  );
}

import Link from "next/link";
import {
  type Offer,
  formatMoney,
  formatOfferDate,
  formatPlanPrice,
  offerSavings,
} from "@/lib/constants/pricing";

/**
 * Happy New Year Offer panel. Every figure comes from the offer config, so the
 * panel and the contact-form prefill can never disagree. While the offer's
 * status is "preview" the panel says so in words, not only in colour.
 */
export default function NewYearOffer({ offer }: { offer: Offer }) {
  const savings = offerSavings(offer);
  const regular = offer.plan.monthly;
  const previous = offer.previousPrice;
  const showStrike =
    previous !== undefined &&
    previous.currency === offer.promo.currency &&
    previous.period === offer.promo.period;

  return (
    <aside className="offer-panel" aria-labelledby="offer-heading">
      {offer.status === "preview" ? (
        <p className="offer-preview">
          Preview only. These prices and dates are not final and are not
          shown on the live site.
        </p>
      ) : null}
      <span className="offer-label">
        {showStrike ? "New Year price" : "New Year introductory price"}
      </span>
      <h3 id="offer-heading">{offer.title}</h3>

      <p className="offer-price">
        <strong>{formatMoney(offer.promo)}</strong>
        <span>
          a {offer.promo.period} for your first {offer.promoMonths} monthly bills
        </span>
        {showStrike && previous ? (
          <span>
            <span className="sr-only">Previously </span>
            <s>{formatPlanPrice(previous)}</s>
          </span>
        ) : null}
      </p>

      <dl className="offer-facts">
        <div>
          <dt>Plan</dt>
          <dd>
            {offer.plan.name}: {offer.plan.includedMinutes} call minutes a
            month included, then {formatMoney(offer.plan.overagePerMinute)} a
            minute
          </dd>
        </div>
        <div>
          <dt>Who qualifies</dt>
          <dd>
            <ul>
              {offer.qualifies.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </dd>
        </div>
        <div>
          <dt>Offer dates</dt>
          <dd>
            <time dateTime={offer.startsOn}>{formatOfferDate(offer.startsOn)}</time>{" "}
            to <time dateTime={offer.endsOn}>{formatOfferDate(offer.endsOn)}</time>{" "}
            (New Zealand time)
          </dd>
        </div>
        <div>
          <dt>Price lasts</dt>
          <dd>Your first {offer.promoMonths} monthly bills</dd>
        </div>
        <div>
          <dt>Then renews at</dt>
          <dd>{formatPlanPrice(regular)}</dd>
        </div>
        {savings ? (
          <div>
            <dt>You save</dt>
            <dd>
              {formatMoney(savings.perMonth)} a month ({savings.percent}%),{" "}
              {formatMoney(savings.total)} over {offer.promoMonths} months on
              the same plan
            </dd>
          </div>
        ) : null}
        <div>
          <dt>Setup</dt>
          <dd>{formatMoney(offer.plan.setup)} one-time, not discounted</dd>
        </div>
      </dl>

      <Link
        className="btn-square btn-primary"
        href={`/contact?offer=${offer.id}#enquiry`}
      >
        Ask for this price
      </Link>
    </aside>
  );
}

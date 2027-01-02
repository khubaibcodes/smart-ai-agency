/**
 * Pricing — the one configuration for every price the site shows.
 *
 * The homepage pricing block, the pricing page, the New Year offer panel and
 * the contact form's offer prefill (the site's only "checkout") all read from
 * here, so an approved change stays consistent everywhere.
 *
 * Rules (see REDESIGN brief, Jan 2027):
 * - Setup bands are the prices already published on the site.
 * - The Sara plan and the New Year offer are PROPOSALS. While `status` is
 *   "preview" they never render on the production site; they show only on
 *   the unlinked, noindex preview page and on non-production deployments.
 * - A struck-through "regular" price is allowed only when `previousPrice` is a
 *   price Smart AI Solutions has actually published. There is none for a
 *   monthly plan, so the offer is labelled "New Year introductory price".
 */
import { BUDGET_OPTIONS } from "./agency";

export type Money = {
  currency: "USD";
  amount: number;
};

export type PlanPrice = Money & {
  period: "month";
};

export type SaraPlan = {
  id: string;
  name: string;
  monthly: PlanPrice;
  includedMinutes: number;
  overagePerMinute: Money;
  setup: Money;
  includes: readonly string[];
  /** Published and approved by the owner. */
  status: "preview" | "approved";
};

export type Offer = {
  id: string;
  title: string;
  plan: SaraPlan;
  promo: PlanPrice;
  /** Number of monthly bills the promo price applies to. */
  promoMonths: number;
  /** ISO dates, inclusive, in the business's time zone. */
  startsOn: string;
  endsOn: string;
  timeZone: string;
  qualifies: readonly string[];
  /** Only set when this exact plan was previously published at this price. */
  previousPrice?: PlanPrice;
  status: "preview" | "approved";
};

/** Published today: one-time setup bands in USD (from the contact budgets). */
export const SETUP_BANDS = BUDGET_OPTIONS.filter(
  (option) => option.value !== "unsure",
).map((option) => {
  const [name, range] = option.label.split(" — ");
  return { value: option.value, name, range };
});

export const MONTHLY_PRICE_NOTE =
  "The monthly price depends on your call minutes, your phone number, any texts and the support you want. Your written quote shows the monthly price, the minutes included and the price of extra minutes before you commit.";

/** Proposed standard plan — preview until approved. */
export const SARA_STARTER: SaraPlan = {
  id: "sara-starter",
  name: "Sara Starter",
  monthly: { currency: "USD", amount: 149, period: "month" },
  includedMinutes: 300,
  overagePerMinute: { currency: "USD", amount: 0.4 },
  setup: { currency: "USD", amount: 499 },
  includes: [
    "One business number diverted to Sara",
    "Your questions, hours and service area written into her script",
    "Messages sent to you after each call",
    "Booking into one connected calendar",
    "Setup and changes done by our team",
  ],
  status: "approved",
};

/** Proposed Happy New Year offer — preview until approved. */
export const NEW_YEAR_OFFER: Offer = {
  id: "new-year-2027",
  title: "Happy New Year Offer",
  plan: SARA_STARTER,
  promo: { currency: "USD", amount: 99, period: "month" },
  promoMonths: 3,
  startsOn: "2027-01-01",
  endsOn: "2027-01-31",
  timeZone: "Pacific/Auckland",
  qualifies: [
    "New Smart AI Solutions customers",
    "One business location and one phone number",
    "Sign up between the offer dates",
  ],
  status: "approved",
};

export function formatMoney(money: Money) {
  const decimals = Number.isInteger(money.amount) ? 0 : 2;
  return `${money.currency} $${money.amount.toFixed(decimals)}`;
}

export function formatPlanPrice(price: PlanPrice) {
  return `${formatMoney(price)}/${price.period}`;
}

/**
 * Savings compare like with like: same plan, currency and billing period.
 * Returns null if the two prices can't be compared.
 */
export function offerSavings(offer: Offer) {
  const regular = offer.plan.monthly;
  if (
    regular.currency !== offer.promo.currency ||
    regular.period !== offer.promo.period ||
    offer.promo.amount >= regular.amount
  ) {
    return null;
  }
  const perMonth = regular.amount - offer.promo.amount;
  return {
    perMonth: { currency: regular.currency, amount: perMonth } as Money,
    total: {
      currency: regular.currency,
      amount: perMonth * offer.promoMonths,
    } as Money,
    percent: Math.round((perMonth / regular.amount) * 100),
  };
}

export function formatOfferDate(iso: string) {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-NZ", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** One sentence the contact form uses, so the enquiry matches the panel. */
export function offerSummary(offer: Offer) {
  return `I'd like the ${offer.title}: ${formatPlanPrice(offer.promo)} for the first ${offer.promoMonths} months of ${offer.plan.name}, then ${formatPlanPrice(offer.plan.monthly)}.`;
}

/**
 * Whether a preview-status price may render on this deployment. Production
 * never shows unapproved prices; previews and local builds do, labelled.
 */
export function canShowOffer(offer: Offer) {
  if (offer.status === "approved") return true;
  return (
    process.env.NEXT_PUBLIC_VERCEL_ENV !== "production" &&
    process.env.VERCEL_ENV !== "production"
  );
}

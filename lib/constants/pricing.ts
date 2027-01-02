/**
 * Sara's prices. Written once: pages, FAQs, llms.txt, the customer area and the
 * structured data all read from here, so changing a number changes it everywhere.
 *
 * The offer must stay real. Every "now" price is worked out from a standard
 * price we will charge when the places are gone or the 12 months end. Don't
 * raise a standard price to make the saving look bigger, and take the offer off
 * the site when the last place is filled.
 */
export const SARA_OFFER = { percent: 25, places: 10, months: 12 } as const;

/** Days of calls included in the setup price. */
export const SARA_TRIAL_DAYS = 30;
export const SARA_CURRENCY = "USD";

const usd = (n: number) => `US$${n.toLocaleString("en-US")}`;
const now = (standard: number) => Math.round(standard * (1 - SARA_OFFER.percent / 100));

function plan<const T extends { setup: number; monthly: number }>(p: T) {
  const setupNow = now(p.setup);
  const monthlyNow = now(p.monthly);
  return {
    ...p,
    setupNow,
    monthlyNow,
    price: {
      setup: usd(p.setup),
      monthly: usd(p.monthly),
      setupNow: usd(setupNow),
      monthlyNow: usd(monthlyNow),
      // The first month is part of setup, so a first year has 11 monthly payments.
      saving: usd(p.setup - setupNow + (SARA_OFFER.months - 1) * (p.monthly - monthlyNow)),
    },
  };
}

export const SARA_PLANS = [
  plan({
    id: "after-hours",
    name: "After hours",
    who: "You answer in the day. Sara takes the calls that come in when you’re closed.",
    setup: 600,
    monthly: 240,
    minutes: 200,
    points: ["Evenings, weekends and holidays", "One phone number", "One set of questions"],
  }),
  plan({
    id: "missed-calls",
    name: "Every missed call",
    who: "Sara takes any call you can’t, day or night.",
    setup: 800,
    monthly: 360,
    minutes: 500,
    points: [
      "While you’re working and after you close",
      "One phone number",
      "Up to three sets of questions, such as new jobs, quotes and existing customers",
      "We go through her calls with you every month",
    ],
  }),
  plan({
    id: "busy-line",
    name: "Busy line",
    who: "For a team with more calls, or more than one location.",
    setup: 1200,
    monthly: 560,
    minutes: 1000,
    points: [
      "While you’re working and after you close",
      "Up to three phone numbers or locations",
      "Separate questions for each one",
      "We go through her calls with you every two weeks",
    ],
  }),
] as const;

const first = SARA_PLANS[0].price;
const last = SARA_PLANS[SARA_PLANS.length - 1].price;
const middle = SARA_PLANS[1].price;

export const SARA_OFFER_LINE = `${SARA_OFFER.percent}% off for our first ${SARA_OFFER.places} customers`;

/** One line, for under a button. */
export const SARA_PRICE_LINE = `From ${first.monthlyNow} a month, after a ${first.setupNow} setup that includes your first ${SARA_TRIAL_DAYS} days.`;

/** The full price, for answers that stand alone. */
export const SARA_PRICE_FULL = `Plans run from ${first.monthlyNow} to ${last.monthlyNow} a month, after a one-time setup of ${first.setupNow} to ${last.setupNow} that includes your first ${SARA_TRIAL_DAYS} days. That’s ${SARA_OFFER_LINE}, on setup and on their first ${SARA_OFFER.months} months. The standard prices are ${first.monthly} to ${last.monthly} a month and ${first.setup} to ${last.setup} for setup.`;

export const PRICING = {
  path: "/pricing",
  title: "AI Receptionist Pricing | Smart AI Solutions",
  description: `Sara, our AI receptionist, costs from ${first.monthlyNow} a month after a ${first.setupNow} setup. Three plans, with ${SARA_OFFER_LINE}.`,
  h1: "Pick the calls you want Sara to take.",
  lead: "Three plans, in US dollars. You’ll have everything in writing before you pay.",
  offer: {
    heading: SARA_OFFER_LINE,
    body: `It comes off your setup and your first ${SARA_OFFER.months} months. After that you pay the standard price shown on your plan.`,
  },
  every: {
    heading: "Every plan includes",
    items: [
      "A call with us to learn how you answer the phone",
      "Your own greeting and questions",
      "Forwarding from the number you already have, if your phone provider supports it",
      "Test calls that you listen to before we start",
      `Your first ${SARA_TRIAL_DAYS} days of calls`,
      "A note after each call",
      "Small changes when your hours or questions change",
      "No long contract. Stop at the end of any month",
    ],
  },
  details: [
    {
      heading: "How you pay",
      body: "Half of the setup price to start. The other half once you’ve heard Sara handle the test calls we agreed on. If she can’t, you don’t pay the second half.",
    },
    {
      heading: `How the ${SARA_OFFER.percent}% off works`,
      body: `It’s for our first ${SARA_OFFER.places} customers, so we can look after each one properly. The lower monthly price lasts for your first ${SARA_OFFER.months} months. We’ll email you a month before it changes to the standard price. When the ${SARA_OFFER.places} places are gone, we’ll take the offer down.`,
    },
    {
      heading: "If you use more minutes than your plan has",
      body: "We’ll tell you before you reach the limit. We won’t charge you more without your OK.",
    },
    {
      heading: "Is it worth it for you?",
      body: `The middle plan is ${middle.monthlyNow} a month. If the extra jobs leave you with more than that, Sara covers her cost. If you only miss a call or two a month, a clear voicemail is probably enough, and it’s free.`,
    },
    {
      heading: "Are there cheaper options?",
      body: "Yes. Some apps cost less, and some can already book appointments, which Sara doesn’t do yet. With us, you don’t set anything up yourself. We do it for you, test her with your kind of calls and fix her when she gets something wrong. If an app does the job, use the app.",
    },
  ],
} as const;

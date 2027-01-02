/**
 * Sara's price, approved by Khubaib in January 2027.
 *
 * Written once. Pages, FAQs, llms.txt and the structured data all read from
 * here, so changing a number here changes it everywhere.
 */
export const SARA_PRICE = {
  currency: "USD",
  setup: 300,
  monthly: 149,
  minutes: 200,
  trialDays: 30,
} as const;

const setup = `US$${SARA_PRICE.setup}`;
const monthly = `US$${SARA_PRICE.monthly}`;
const minutes = SARA_PRICE.minutes;

/** One line, for under a button. */
export const SARA_PRICE_LINE = `${setup} to set up, with your first ${SARA_PRICE.trialDays} days included. Then ${monthly} a month if you want to keep her.`;

/** The full price, for answers that stand alone. */
export const SARA_PRICE_FULL = `${setup} to set up, with your first ${SARA_PRICE.trialDays} days included. Then ${monthly} a month for up to ${minutes} minutes of calls.`;

export const PRICING = {
  path: "/pricing",
  title: "AI Receptionist Pricing | Smart AI Solutions",
  description: `Sara, our AI receptionist, costs ${setup} to set up with the first ${SARA_PRICE.trialDays} days included, then ${monthly} a month for up to ${minutes} minutes of calls.`,
  h1: "One setup price. One monthly price.",
  lead: "Prices are in US dollars. You’ll have everything in writing before you pay.",
  heroPoints: [
    `Your first ${SARA_PRICE.trialDays} days are included in the setup price`,
    "You pay the second half after you’ve heard the test calls",
    "Stop at the end of any month",
  ],
  plans: [
    {
      price: setup,
      term: "once, to set up",
      points: [
        "A call with us to learn how you answer the phone",
        "Your greeting and your questions",
        "Call forwarding from the number you already have, if your phone provider supports it",
        "Test calls that you listen to before we start",
        `Your first ${SARA_PRICE.trialDays} days, with up to ${minutes} minutes of calls`,
      ],
    },
    {
      price: monthly,
      term: "a month, if you want to continue",
      points: [
        `Up to ${minutes} minutes of calls each month`,
        "A note after each call",
        "Small changes when your hours or questions change",
        "Help from the people who built it",
        "No long contract. Stop at the end of any month.",
      ],
    },
  ],
  pilot:
    "We’re starting with three plumbing businesses so we can look after each one properly.",
  details: [
    {
      heading: "How you pay",
      body: "Half to start. The other half once you’ve heard Sara handle the test calls we agreed on. If she can’t, you don’t pay the second half.",
    },
    {
      heading: `If you use more than ${minutes} minutes`,
      body: "We’ll tell you before you reach the limit. We won’t charge you more without your OK.",
    },
    {
      heading: "Is it worth it for you?",
      body: `Sara costs ${monthly} a month. If one extra job a month leaves you with more than that, she covers her cost. If you only miss a call or two a month, a clear voicemail is probably enough, and it’s free.`,
    },
    {
      heading: "Are there cheaper options?",
      body: "Yes. There are apps you set up yourself for less, and some are good. We set Sara up for you, test her with your kind of calls and fix her when she gets something wrong. If an app does the job, use the app.",
    },
  ],
} as const;

import type { FaqItem } from "@/lib/types";

/**
 * AEO / answer-engine content — short, quotable, conversion-focused.
 * FAQ answers are written to stand alone in AI Overviews and ChatGPT citations.
 */

export const HOME_FAQ_ITEMS: FaqItem[] = [
  {
    question: "Can I keep my business number?",
    answer: "We’ll check whether your provider supports forwarding busy or unanswered calls. You choose when Sara should pick up.",
  },
  {
    question: "Can Sara book appointments?",
    answer: "With a connected calendar, Sara can check available times and confirm a booking. You can also start with messages only.",
  },
  {
    question: "Can I use Sara in my country?",
    answer: "We work remotely with businesses worldwide. Tell us your country, time zone and preferred language so we can check local numbers, voice options and messaging support.",
  },
  {
    question: "What happens in the demo?",
    answer: "Use fictional details to try a typical call. The demo won’t book a real appointment or change your phone service.",
  },
];

export const AEO_FAQ_ITEMS: FaqItem[] = [
  ...HOME_FAQ_ITEMS,
  {
    question: "What is the cost of an AI receptionist?",
    answer:
      "Smart AI Solutions scopes every build under USD $1,000 for starter packages, plus a monthly run cost that scales with call minutes. After a free 30-minute discovery call we send a fixed quote — and we’ll say if your volume is too low to be worth it.",
  },
  {
    question: "Is there an AI voice agent for dental practices?",
    answer:
      "Yes. Sara answers the calls your front desk can’t take, asks what kind of visit the patient needs and passes it to your team. If you connect a calendar, she can offer your free times too. She doesn’t give clinical advice.",
  },
  {
    question: "Do you offer an AI answering service for HVAC and plumbing?",
    answer:
      "Yes. Sara answers HVAC and plumbing calls when you can’t, takes the suburb and the problem, and sends you the details. With a connected calendar she can book a daytime visit. Urgent calls follow the rule you choose.",
  },
  {
    question: "Can AI handle salon and gym booking calls?",
    answer:
      "Yes. Sara asks which service or class the caller wants and when. With a connected calendar she can book a free time. Without one, she notes the request and your team confirms it.",
  },
  {
    question: "Do you offer an AI phone agent in New Zealand?",
    answer:
      "Smart AI Solutions is a remote team building AI voice agents for NZ businesses and clients worldwide. In most cases you keep your number and divert the calls you can’t answer to Sara.",
  },
  {
    question: "Does the AI text booking confirmation?",
    answer:
      "Text confirmations are an optional part of the setup. We check that texting works in your country and include the cost in your quote. Without it, Sara reads the details back to the caller before the call ends.",
  },
  {
    question: "What is Sara AI voice agent?",
    answer:
      "Sara is Smart AI Solutions’ AI voice receptionist: she answers calls you can’t take, collects the details and passes them to you. With a connected calendar she can book appointments for clinics, salons, gyms, trades and other service businesses.",
  },
  {
    question: "Is an AI voice agent good for small business?",
    answer:
      "Yes — especially if missed calls cost you jobs. An AI answering service covers nights and weekends at a fraction of overnight staff, while booking into your real calendar and handing complex calls to a person when needed.",
  },
];

export type SeoLandingContent = {
  path: string;
  title: string;
  description: string;
  badge: string;
  h1: string;
  lead: string;
  answerFirst: string;
  sections: {
    heading: string;
    body: string;
    table?: { head: string[]; rows: string[][] };
    /** Where the facts come from, shown under the section. */
    source?: string;
    link?: { label: string; href: string };
  }[];
  /** The date the facts were last checked, shown on the page (YYYY-MM-DD). */
  checked?: string;
  bullets?: string[];
  faqs?: FaqItem[];
  related: { label: string; href: string }[];
};

export const VOICE_AI_PAGE: SeoLandingContent = {
  path: "/services/voice-ai-agents",
  title: "AI Voice Agents That Book Appointments",
  description:
    "AI voice agents that answer calls you can’t take, collect the details and book into a connected calendar. For clinics, salons, gyms, HVAC and home services.",
  badge: "AI Voice Agents",
  h1: "AI voice agent that books the call",
  lead: "Sara is the AI voice agent from Smart AI Solutions. She answers when you can’t, takes the details and can book into your calendar.",
  answerFirst:
    "An AI voice agent speaks with the caller, understands the request and acts on it without a person on the line. Smart AI Solutions’ agent, Sara, works as an AI receptionist for small businesses: she answers calls you can’t take, sends you the details and, with a connected calendar, books the appointment.",
  sections: [
    {
      heading: "After-hours AI call handling",
      body: "Nights and weekends are when many booking calls arrive — and when most small businesses miss them. Sara answers on the first rings as your AI phone agent, so callers don’t hang up.",
    },
    {
      heading: "Live calendar booking",
      body: "When you connect a calendar, she checks the times you’ve marked as free, agrees one with the caller and adds the appointment. Without a calendar, she notes the preferred time for you to confirm.",
    },
    {
      heading: "Clear confirmation",
      body: "Sara reads the details back before the call ends. Text confirmations can be added to your setup where your country and number support them.",
    },
  ],
  bullets: [
    "Message taking, or booking with a calendar",
    "Works on your existing number",
    "Dental, salon, gym, HVAC, plumbing & clinics",
    "Hand-off to a human when needed",
  ],
  faqs: [
    {
      question: "How fast can an AI voice agent go live?",
      answer:
        "Most Smart AI Solutions voice agents answer real calls within two to four weeks, including calendar integration and testing against real call patterns.",
    },
    {
      question: "Will callers know it’s AI?",
      answer:
        "Sara discloses that she’s an automated assistant when required, and hands off to a person when the caller asks or the request is outside what she handles.",
    },
    {
      question: "Is an AI voice agent the same as an AI receptionist?",
      answer:
        "On this site they do the same job. The AI voice agent answers the phone. “AI receptionist” describes the front desk work it does: taking details, and booking when a calendar is connected.",
    },
  ],
  related: [
    { label: "AI voice receptionist", href: "/services/ai-receptionist" },
    { label: "How it works", href: "/how-it-works" },
    { label: "Pricing", href: "/pricing" },
    { label: "Talk to Sara", href: "/#talk-to-sara" },
  ],
};

export const AI_RECEPTIONIST_PAGE: SeoLandingContent = {
  path: "/services/ai-receptionist",
  title: "AI Receptionist for Small Business",
  description:
    "An AI receptionist for small businesses that answers calls you can’t take, sends you the details and can book jobs. For trades, clinics and salons.",
  badge: "AI Voice Receptionist",
  h1: "AI receptionist for small businesses",
  lead: "Smart AI Solutions’ AI receptionist answers when you can’t, takes the details and can book a time in your calendar.",
  answerFirst:
    "An AI receptionist from Smart AI Solutions answers your business phone like a front desk. It greets the caller, asks your questions and sends you the details, including after hours or while you’re with a customer. If you connect a calendar, it can book the appointment too.",
  sections: [
    {
      heading: "24/7 AI receptionist coverage",
      body: "Stop missing calls when you’re closed or with a customer. Your AI voice receptionist picks up, captures the request, and books when it can.",
    },
    {
      heading: "After-hours AI answering service",
      body: "Ideal for clinics, salons, gyms, HVAC, and plumbing teams that can’t staff nights. Sara is the AI that answers the phone after hours and keeps the calendar filling.",
    },
    {
      heading: "Built for booking businesses",
      body: "Not a generic chatbot. It follows your questions, your hours and your booking rules, and passes a caller to a person when your rules say so.",
    },
  ],
  bullets: [
    "AI receptionist that books appointments",
    "After-hours and weekend coverage",
    "Optional text confirmations",
    "From Smart AI Solutions",
  ],
  faqs: [
    {
      question: "Is an AI receptionist good for small business?",
      answer:
        "Yes, when missed calls cost you jobs. An AI receptionist covers nights and weekends for less than overnight staff, and books into your real calendar.",
    },
    {
      question: "Can an AI receptionist book appointments?",
      answer:
        "Yes, with a connected calendar. Sara checks your free times and books one while the caller is on the line. Without a calendar, she takes a message with the time they prefer.",
    },
    {
      question: "Does an after hours AI receptionist replace my team?",
      answer:
        "No. It covers the calls you cannot take. Complex or upset callers can still be handed to a person, with the transcript attached.",
    },
  ],
  related: [
    { label: "What it costs", href: "/ai-receptionist-cost" },
    { label: "AI receptionist NZ", href: "/ai-receptionist-nz" },
    { label: "AI voice agents", href: "/services/voice-ai-agents" },
    { label: "Dental", href: "/ai-receptionist-for-dentists" },
    { label: "Home services", href: "/industries/home-services" },
    { label: "Salons", href: "/ai-receptionist-for-salons" },
    { label: "Gyms", href: "/industries/salons-gyms" },
  ],
};

/** Gyms and studios. Salons have their own page at /ai-receptionist-for-salons. */
export const SALONS_GYMS_PAGE: SeoLandingContent = {
  path: "/industries/salons-gyms",
  title: "AI Receptionist for Gyms and Studios",
  description:
    "An AI receptionist for gyms and fitness studios. Sara answers tour and membership calls while you coach, and can book visits into your calendar.",
  badge: "Gyms & studios",
  h1: "AI receptionist for gyms and studios",
  lead: "You’re coaching a class. The phone rings. Sara answers, finds out what the caller wants and passes it to your team.",
  answerFirst:
    "An AI receptionist for gyms answers the calls your team can’t take during classes or after closing. Sara, from Smart AI Solutions, asks about tours, classes and memberships, sends you the details, and can book a visit when your calendar is connected.",
  sections: [
    {
      heading: "Tour and trial requests",
      body: "Sara asks what the caller wants to try, which day suits and how to reach them. With a connected calendar she can offer the tour times you’ve marked as free.",
    },
    {
      heading: "Membership questions",
      body: "She can read out the prices, opening hours and class times you’ve approved. Cancellations, billing and anything personal go to your team.",
    },
    {
      heading: "A typical call",
      body: "Someone rings at 7 pm about a beginner class. Sara checks which days suit, notes their number and sends your front desk a short summary.",
    },
  ],
  faqs: [
    {
      question: "Can an AI receptionist book gym tours?",
      answer:
        "Yes, if you connect a calendar with your free tour times. Without one, Sara notes the time the caller prefers and your team confirms it.",
    },
    {
      question: "Can Sara answer questions about membership prices?",
      answer:
        "She can read out set prices you’ve given her. Special offers, refunds and cancellations go to your team.",
    },
  ],
  bullets: [
    "Tour and trial enquiries",
    "Approved prices and opening hours",
    "Calendar booking when connected",
    "Hear the fitness studio sample on the homepage",
  ],
  related: [
    { label: "Sara for salons", href: "/ai-receptionist-for-salons" },
    { label: "AI voice agents", href: "/services/voice-ai-agents" },
    { label: "How it works", href: "/how-it-works" },
  ],
};

/** Primary home-services URL (HVAC, plumbing, detailing). */
export const HOME_SERVICES_PAGE: SeoLandingContent = {
  path: "/industries/home-services",
  title: "AI Receptionist for Tradies and Home Services",
  description:
    "An AI receptionist for tradies. Sara answers while you’re on the tools, takes the suburb and job details, and can book visits into your calendar.",
  badge: "Home services",
  h1: "AI receptionist for tradies and home services",
  lead: "You’re on a job. The phone rings. Sara answers, takes the suburb and the job, and sends you the details.",
  answerFirst:
    "An AI receptionist for tradies answers the calls you can’t take on site. Sara, from Smart AI Solutions, asks for the suburb and the job, sends you the details, and can book a visit when your calendar is connected.",
  sections: [
    {
      heading: "HVAC after-hours booking",
      body: "AC and heating calls at night need a bookable daytime slot. With a connected calendar, Sara offers the visit times you’ve marked as free. Otherwise she notes the time the caller prefers.",
    },
    {
      heading: "Plumbing and home service jobs",
      body: "Plumbing, detailing, carpet cleaning, and other home-service calls often come at night or on weekends. Sara takes the job details so you can follow up.",
    },
    {
      heading: "A typical job call",
      body: "A burst-pipe call comes in while you are under a sink. Sara takes the address and the caller’s number, then follows the urgent-call rule you set, such as sending the call to your on-call number.",
    },
  ],
  faqs: [
    {
      question: "Can an AI answering service book HVAC jobs?",
      answer:
        "Yes, if you connect a calendar with your free visit times. Without one, she notes the time the caller prefers and your team confirms it.",
    },
    {
      question: "Does it work for plumbing and other home services?",
      answer:
        "Yes. Plumbing, detailing, and similar booking calls are handled the same way: answer, take the job details, then book or pass them to you.",
    },
  ],
  bullets: [
    "AI receptionist for HVAC & plumbing",
    "AI voice agent for home services",
    "Calendar booking when connected",
    "Built by Smart AI Solutions (NZ, worldwide)",
  ],
  related: [
    { label: "Plumbers", href: "/ai-receptionist-for-plumbers" },
    { label: "Electricians", href: "/ai-receptionist-for-electricians" },
    { label: "HVAC", href: "/ai-receptionist-for-hvac" },
    { label: "Cleaners", href: "/ai-receptionist-for-cleaners" },
    { label: "Mechanics", href: "/ai-receptionist-for-mechanics" },
    { label: "What it costs", href: "/ai-receptionist-cost" },
  ],
};

/** @deprecated Prefer HOME_SERVICES_PAGE — kept for redirects/imports. */
export const TRADES_PAGE = HOME_SERVICES_PAGE;

export const WHATSAPP_AI_PAGE: SeoLandingContent = {
  path: "/services/whatsapp-ai-agents",
  title: "WhatsApp AI Agent for Business Bookings",
  description:
    "WhatsApp AI agent that replies instantly, books appointments, and escalates to your team. AI automation for small business messaging — day or night.",
  badge: "WhatsApp AI",
  h1: "WhatsApp AI agent that books while you work",
  lead: "Customers message when it’s convenient for them. Sara’s messaging twin answers on WhatsApp and SMS, books when it can, and hands off with the full thread when it can’t.",
  answerFirst:
    "A WhatsApp AI agent replies to customer messages around the clock, answers common questions, takes bookings, and escalates to a human with the conversation attached.",
  sections: [
    {
      heading: "Where customers already are",
      body: "Runs on your WhatsApp Business number so nothing changes for the customer. After-hours DMs stop sitting unread until Monday.",
    },
    {
      heading: "Bookings and status without a switchboard",
      body: "Handles availability, appointment requests, and simple order status — the same revenue jobs as voice, on the channel people prefer to type.",
    },
    {
      heading: "Pairs with your AI voice receptionist",
      body: "Phone and WhatsApp can share one calendar truth. Missed calls and late messages both convert into booked jobs.",
    },
  ],
  bullets: [
    "WhatsApp AI agent for small business",
    "SMS where needed",
    "Calendar booking + human escalation",
    "Works with Sara voice on the same systems",
  ],
  faqs: [
    {
      question: "Can a WhatsApp AI agent book appointments?",
      answer:
        "Yes. Smart AI Solutions connects WhatsApp to your live calendar so the agent can offer real times, confirm the booking, and escalate when the request needs a person.",
    },
  ],
  related: [
    { label: "AI voice receptionist", href: "/services/ai-receptionist" },
    { label: "AI voice agents", href: "/services/voice-ai-agents" },
    { label: "Talk to Sara", href: "/#talk-to-sara" },
    { label: "Pricing", href: "/pricing" },
  ],
};

export const HOW_IT_WORKS_PAGE: SeoLandingContent = {
  path: "/how-it-works",
  title: "How an AI Receptionist Books Appointments | Smart AI Solutions",
  description:
    "How the Smart AI Solutions AI receptionist works: it answers the call, takes the details, and books into your calendar or sends you a clear note.",
  badge: "How it works",
  h1: "How the AI receptionist books the call",
  lead: "Three steps. No new phone number. You keep the calendar.",
  answerFirst:
    "An AI receptionist from Smart AI Solutions answers the phone, asks your questions, and either books into your connected calendar or sends you the details. A person still takes the call when the caller needs one.",
  sections: [
    {
      heading: "1. Answer",
      body: "Caller dials your business. Sara greets them as your AI voice receptionist and understands what they need — booking, reschedule, or a message.",
    },
    {
      heading: "2. Book",
      body: "With a connected calendar, she offers times you’ve marked as free and adds the appointment. Without one, she takes a message with the preferred time.",
    },
    {
      heading: "3. Confirm",
      body: "Sara reads the details back to the caller and you get a summary. Text confirmations and call transfers can be added to your setup.",
    },
  ],
  bullets: [
    "Usually live in 2–4 weeks",
    "Calendar and optional text setup",
    "Sample calls for seven industries on the homepage",
    "Free discovery call to scope fit",
  ],
  related: [
    { label: "AI voice agents", href: "/services/voice-ai-agents" },
    { label: "Pricing", href: "/pricing" },
    { label: "FAQ", href: "/faq" },
    { label: "Book a call", href: "/contact#book" },
  ],
};

export const PRICING_PAGE: SeoLandingContent = {
  path: "/pricing",
  title: "AI Receptionist Pricing | Smart AI Solutions",
  description:
    "AI receptionist and AI voice agent packages from Smart AI Solutions start under USD $1,000. Book a free discovery call for a fixed quote.",
  badge: "Pricing",
  h1: "AI receptionist pricing",
  lead: "Start with a free 30-minute call. We’ll agree on call handling, booking rules and ongoing costs before you commit.",
  answerFirst:
    "Smart AI Solutions prices an AI receptionist under USD $1,000 to start, then a monthly fee based on call volume. You get a fixed quote after a free discovery call.",
  sections: [
    {
      heading: "What affects the setup cost?",
      body: "Taking messages needs less setup than checking a live calendar or routing calls across multiple businesses. We scope those connections before quoting.",
    },
    {
      heading: "What you get",
      body: "Scoped build, calendar booking and text confirmations where included, and a clear monthly estimate for minutes. Fully managed options available.",
    },
    {
      heading: "Next step",
      body: "Book a free 30-minute discovery call. We’ll say honestly if AI voice is worth it for your call volume — and send a fixed quote.",
    },
  ],
  bullets: [
    "Fixed quote after discovery",
    "No long-term lock-in required to start",
    "Remote team serving clients worldwide",
    "Talk to Sara demo before you buy",
  ],
  related: [
    { label: "Contact", href: "/contact" },
    { label: "How it works", href: "/how-it-works" },
    { label: "FAQ", href: "/faq" },
  ],
};

export const NZ_PAGE: SeoLandingContent = {
  path: "/ai-receptionist-nz",
  title: "AI Receptionist NZ for Small Businesses",
  description:
    "Sara is an AI receptionist for New Zealand trades, clinics and salons. She answers calls you miss, takes the details and can book into your calendar.",
  badge: "AI receptionist NZ",
  h1: "AI receptionist for New Zealand businesses",
  lead: "Sara answers when you can’t, asks the questions you choose and sends you the details.",
  answerFirst:
    "Smart AI Solutions sets up Sara, an AI receptionist for small businesses in New Zealand. You divert the calls you can’t answer. Sara speaks with the caller, asks your questions and sends you a note. If you connect a calendar, she can book a time too.",
  checked: "2026-12-31",
  sections: [
    {
      heading: "How it works with your NZ number",
      body: "You keep your number and divert calls to Sara when you’re busy or don’t answer. Spark and One NZ both publish guides for diverting calls you don’t answer. We check your own provider and plan before setup.",
      source: "Spark and One NZ help pages.",
    },
    {
      heading: "Questions that fit your work",
      body: "A plumber needs the suburb and the problem. A garage needs the make, the model and whether it’s a WOF or a repair. We write Sara’s questions around your jobs, your service area and your hours in New Zealand time.",
      link: { label: "See Sara for tradies", href: "/industries/home-services" },
    },
    {
      heading: "What it costs",
      body: "Setup is a one-time price under USD $1,000. The monthly price depends on your calls. You get a fixed quote after a free 30-minute call, before you commit to anything.",
      link: { label: "Compare NZ prices", href: "/ai-receptionist-cost" },
    },
    {
      heading: "Who sets it up",
      body: "Smart AI Solutions is a small remote team in New Zealand and Pakistan. You talk to the people who build your setup, by phone, email or WhatsApp.",
      link: { label: "Meet the team", href: "/about" },
    },
    {
      heading: "When you don’t need one",
      body: "If you rarely miss a call, a clear voicemail or a missed-call text may be enough. Tell us how many calls you miss in a normal week and we’ll say if Sara makes sense.",
    },
  ],
  faqs: [
    {
      question: "Can I keep my New Zealand phone number?",
      answer:
        "Usually, yes. Customers keep calling the same number, and you divert the calls you can’t answer. We check that your provider and plan support this before setup.",
    },
    {
      question: "Does Sara have a New Zealand accent?",
      answer:
        "Voice choices change, so we play you the ones available before you pick. If a Kiwi accent matters to you, tell us on the first call.",
    },
    {
      question: "Should I tell callers that Sara is an AI?",
      answer:
        "We recommend it. Sara can say she’s an AI assistant in her greeting. Your privacy statement should also explain how you handle call details.",
    },
    {
      question: "Which New Zealand businesses is Sara for?",
      answer:
        "Businesses that miss calls while they work: plumbers, electricians, heat pump installers, mechanics, cleaners, salons, dentists and physiotherapists.",
    },
  ],
  related: [
    { label: "Plumbers", href: "/ai-receptionist-for-plumbers" },
    { label: "Electricians", href: "/ai-receptionist-for-electricians" },
    { label: "Mechanics", href: "/ai-receptionist-for-mechanics" },
    { label: "Physiotherapists", href: "/ai-receptionist-for-physiotherapists" },
    { label: "How it works", href: "/how-it-works" },
  ],
};

/**
 * Every price here was read on the provider's own website on the `checked`
 * date. Read them again before changing that date.
 */
export const COST_PAGE: SeoLandingContent = {
  path: "/ai-receptionist-cost",
  title: "AI Receptionist Cost in NZ: What You’ll Pay",
  description:
    "AI receptionist prices in NZ run from about NZ$80 to NZ$730 a month. See what changes the price, how to work out your minutes, and what Sara costs to set up.",
  badge: "Cost guide",
  h1: "How much does an AI receptionist cost in NZ?",
  lead: "Real published prices, what changes them, and how to work out if it pays for itself.",
  answerFirst:
    "Seven New Zealand providers we checked publish prices from NZ$79.99 to about NZ$730 a month. Setup runs from free to about NZ$1,500. Smart AI Solutions charges a one-time setup price under USD $1,000, then a monthly price based on your calls.",
  checked: "2026-12-31",
  sections: [
    {
      heading: "Published AI receptionist prices in NZ",
      body: "These are the plans that show both a price and a number of call minutes. Some prices include GST and some don’t, so ask before you compare.",
      table: {
        head: ["Plan size", "Price a month", "Call minutes included"],
        rows: [
          ["Small", "NZ$79.99 to NZ$199", "100 to 200"],
          ["Medium", "NZ$179.99 to NZ$249", "250 to 450"],
          ["Large", "NZ$349.99 to about NZ$730", "600 to 1,000"],
        ],
      },
      source:
        "Aroha AI, TradieCall, Talkify and Traffik websites. Traffik charges NZ$169 a week, which we changed to a monthly figure. AutomateAI, ServiceGecko and Bizzy Boss also publish prices of NZ$147 to NZ$249 a month, plus GST or usage. Prices change, so check with the provider.",
    },
    {
      heading: "What changes the price",
      body: "Minutes matter most. Three of the four providers above charge 10 to 35 cents for each extra minute. Booking into a calendar takes more setup than taking messages. Texts, extra phone numbers and more than one location can add to the bill.",
    },
    {
      heading: "How to work out your minutes",
      body: "Multiply the calls you miss each week by the minutes each call takes, then by 4.3. Twenty calls a week at two minutes each is about 172 minutes a month.",
    },
    {
      heading: "When it pays for itself",
      body: "Divide the monthly price by what you keep from one job. If a plan costs NZ$200 and you keep NZ$100 from a job after costs, two extra jobs a month cover it. Some callers would have rung back anyway, so only count the jobs you would have lost.",
      link: { label: "Try the missed-call calculator", href: "/ai-receptionist-for-plumbers#missed-calls" },
    },
    {
      heading: "What Sara costs",
      body: "Setup is a one-time price under USD $1,000. The monthly price depends on your calls and messages. You get a fixed quote after a free 30-minute call.",
      link: { label: "See setup budgets", href: "/pricing" },
    },
    {
      heading: "AI receptionist or human answering service?",
      body: "A person is better for long, sensitive or unusual calls. An AI receptionist suits short calls that follow a pattern, such as bookings and quote requests, at any hour. Some businesses use both.",
    },
  ],
  faqs: [
    {
      question: "How much does an AI receptionist cost per month in NZ?",
      answer:
        "Published plans we checked on 31 December 2026 ran from NZ$79.99 to about NZ$730 a month. The lower prices include about 100 to 200 call minutes.",
    },
    {
      question: "Is an AI receptionist worth it for a small business?",
      answer:
        "It can be, if you often miss calls and each job is worth a lot more than the call. If you miss one or two calls a month, it probably isn’t.",
    },
    {
      question: "What should I ask before I sign up?",
      answer:
        "Ask about the setup fee, included minutes, the price of extra minutes and texts, GST, the shortest contract, and who owns the phone number if you leave.",
    },
    {
      question: "Is there a cheaper option?",
      answer:
        "Yes. A clear voicemail costs little, and some providers sell a text that goes out after a missed call. Neither one speaks with the caller.",
    },
  ],
  related: [
    { label: "AI receptionist NZ", href: "/ai-receptionist-nz" },
    { label: "Sara for tradies", href: "/industries/home-services" },
    { label: "How it works", href: "/how-it-works" },
    { label: "FAQ", href: "/faq" },
  ],
};

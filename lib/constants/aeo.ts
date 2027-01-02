import type { FaqItem } from "@/lib/types";
import { FAQ_ITEMS } from "./content";
import { SARA_PLANS, SARA_PRICE_FULL, SARA_PRICE_LINE } from "./pricing";

/**
 * Text for the search landing pages and FAQs.
 *
 * What Sara does today: answers forwarded calls, says she's an AI, asks the
 * owner's questions and sends a note. She does not book, text, transfer or
 * change appointments for customers yet. Don't write that she does until those
 * have passed a real test call (see SARA_SCOPE in content.ts).
 */

export const HOME_FAQ_ITEMS: FaqItem[] = [
  {
    question: "Does Sara book appointments?",
    answer:
      "Not yet. Right now she takes the caller’s details and sends you a note, and you confirm the time yourself. We’re testing calendar booking and will offer it when it’s reliable.",
  },
  {
    question: "Do callers know they’re speaking to an AI?",
    answer: "Yes. Sara says so at the start of the call.",
  },
  {
    question: "Can I keep my number?",
    answer:
      "Usually. You forward the calls you can’t answer. We check that your provider supports it before you pay.",
  },
  {
    question: "What does Sara cost?",
    answer: SARA_PRICE_FULL,
  },
  {
    question: "What if Sara gets something wrong?",
    answer:
      "It can happen, especially on a noisy line. You’ll have the note to check, and you still ring the customer yourself. Tell us and we’ll fix it.",
  },
  {
    question: "What happens in the demo?",
    answer:
      "Use fictional details to try a typical call. The demo won’t book a real appointment or change your phone service.",
  },
];

export const AEO_FAQ_ITEMS: FaqItem[] = [
  ...HOME_FAQ_ITEMS,
  {
    question: "Does Sara text my customers?",
    answer:
      "Not yet. We’re still testing it and will offer it when it works reliably.",
  },
  ...FAQ_ITEMS,
  {
    question: "What is Sara?",
    answer:
      "Sara is an AI receptionist from Smart AI Solutions. She answers the calls you can’t take, asks the questions you choose and sends you a note so you can ring back.",
  },
  {
    question: "Do you offer an AI answering service for plumbers and HVAC companies?",
    answer:
      "Yes. Sara answers when you can’t, takes the suburb and the problem, and sends you the details. Urgent calls follow the instructions you choose, such as giving the caller your emergency number.",
  },
  {
    question: "Can a dental practice use Sara?",
    answer:
      "She can take the calls your front desk can’t reach, ask what kind of visit the patient needs and pass it to your team. She doesn’t give clinical advice, and your team confirms the appointment.",
  },
  {
    question: "Can Sara take calls for a salon or gym?",
    answer:
      "Yes. She asks which service or class the caller wants and which day suits, then sends you the request. You confirm the time.",
  },
  {
    question: "Do you work with businesses in New Zealand?",
    answer:
      "Yes. We’re based in Pakistan and work with New Zealand businesses remotely. You keep your number and forward the calls you can’t answer, if your provider supports it.",
  },
  {
    question: "Is an AI receptionist worth it for a small business?",
    answer:
      "It can be, if you often miss calls and a job is worth much more than the call. If you only miss one or two calls a month, a clear voicemail is probably enough.",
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
  title: "AI Voice Agent for Small Businesses",
  description:
    "Sara is an AI voice agent that answers the calls you can’t take, asks your questions and sends you a note. For trades and small service businesses.",
  badge: "AI Voice Agent",
  h1: "AI voice agent for the calls you miss",
  lead: "Sara answers when you can’t, asks what the caller needs and sends you a note.",
  answerFirst:
    "An AI voice agent speaks with a caller, understands what they need and does something useful with it. Our voice agent, Sara, works as a receptionist for small businesses. She takes the details of the calls you can’t answer and sends them to you, so you can ring back ready.",
  sections: [
    {
      heading: "What happens on a call",
      body: "Sara greets the caller with your business name and says she’s an AI assistant. She asks the questions you chose, takes a number to ring back and ends the call politely.",
    },
    {
      heading: "What you get",
      body: "A short note with the caller’s name, number, what they need and when to ring. You decide who to call back first.",
    },
    {
      heading: "What she doesn’t do yet",
      body: "Sara doesn’t book into your calendar, text your customers or transfer live calls. We’re still testing those, and we’ll offer them when they work reliably.",
    },
  ],
  bullets: [
    "Says she’s an AI at the start of the call",
    "Asks the questions you choose",
    "Uses call forwarding from your existing number",
    "Follows your instructions for urgent calls",
  ],
  faqs: [
    {
      question: "How long does setup take?",
      answer:
        "We agree a date with you on the first call. No customer call goes to Sara until you’ve listened to the test calls.",
    },
    {
      question: "Is an AI voice agent the same as an AI receptionist?",
      answer:
        "On this site, yes. “AI voice agent” describes the technology on the phone. “AI receptionist” describes the job she does: answering, asking and passing on the details.",
    },
    {
      question: "What if the caller wants a person?",
      answer:
        "Sara can’t transfer a live call yet. She takes their number and says so in the note, so you can ring them yourself.",
    },
  ],
  related: [
    { label: "AI receptionist", href: "/services/ai-receptionist" },
    { label: "How it works", href: "/how-it-works" },
    { label: "Pricing", href: "/pricing" },
    { label: "Hear a sample call", href: "/#talk-to-sara" },
  ],
};

export const AI_RECEPTIONIST_PAGE: SeoLandingContent = {
  path: "/services/ai-receptionist",
  title: "AI Receptionist for Small Business",
  description:
    "An AI receptionist for small businesses. Sara answers the calls you can’t take, asks your questions and sends you a note so you can ring back ready.",
  badge: "AI Receptionist",
  h1: "AI receptionist for small businesses",
  lead: "Sara picks up when you can’t, takes the caller’s details and sends you a note.",
  answerFirst:
    "An AI receptionist answers your business phone when you can’t. Sara greets the caller with your business name, asks the questions you choose and sends you the details, including after hours or while you’re with a customer. You ring back and agree the time yourself.",
  sections: [
    {
      heading: "When you’re busy or closed",
      body: "You forward the calls you can’t answer, and you choose when Sara picks up: every call, only missed calls, or only after hours.",
    },
    {
      heading: "Your questions, not a script",
      body: "A plumber needs the suburb and the problem. A salon needs the service and the day. We write Sara’s questions with you, and change them when your work changes.",
    },
    {
      heading: "Tested before she takes real calls",
      body: "You listen to test calls first. If Sara can’t handle the calls we agreed on, you don’t pay the second half of the setup fee.",
      link: { label: "See the price", href: "/pricing" },
    },
  ],
  bullets: [
    "Takes messages while you work",
    "Covers evenings and weekends",
    "Says she’s an AI assistant",
    "Set up for you by the people who built her",
  ],
  faqs: [
    {
      question: "Can an AI receptionist book appointments?",
      answer:
        "Some can. Sara doesn’t yet. She notes the time the caller prefers and you confirm it. We’re testing calendar booking and will offer it when it’s reliable.",
    },
    {
      question: "Does Sara replace my receptionist?",
      answer:
        "No. She takes the calls your team would have missed. Anything that needs a person still goes to a person.",
    },
    {
      question: "Who is Sara right for?",
      answer:
        "Businesses that often miss calls while they work, and ring people back. We’re starting with plumbers. If you rarely miss a call, you probably don’t need her.",
    },
  ],
  related: [
    { label: "Sara for plumbers", href: "/ai-receptionist-for-plumbers" },
    { label: "What it costs", href: "/ai-receptionist-cost" },
    { label: "AI receptionist NZ", href: "/ai-receptionist-nz" },
    { label: "AI voice agent", href: "/services/voice-ai-agents" },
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
    "An AI receptionist for gyms and fitness studios. Sara answers tour and membership calls while you coach, and sends your team the details.",
  badge: "Gyms & studios",
  h1: "AI receptionist for gyms and studios",
  lead: "You’re coaching a class. The phone rings. Sara answers, finds out what the caller wants and passes it to your team.",
  answerFirst:
    "An AI receptionist for gyms answers the calls your team can’t take during classes or after closing. Sara asks about tours, classes and memberships and sends you the details. Your team confirms the visit.",
  sections: [
    {
      heading: "Tour and trial requests",
      body: "Sara asks what the caller wants to try, which day suits and how to reach them. Your front desk rings back to agree the time.",
    },
    {
      heading: "Membership questions",
      body: "She can read out the prices, opening hours and class times you’ve approved. Cancellations, billing and anything personal go to your team.",
    },
    {
      heading: "A typical call",
      body: "Someone rings at 7 pm about a beginner class. Sara asks which days suit, notes their number and sends your front desk a short summary.",
    },
  ],
  faqs: [
    {
      question: "Can an AI receptionist book gym tours?",
      answer:
        "Sara doesn’t book them yet. She notes the time the caller prefers and your team confirms it.",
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
    "A note for your front desk after each call",
    "Your team confirms every visit",
  ],
  related: [
    { label: "Sara for salons", href: "/ai-receptionist-for-salons" },
    { label: "AI voice agent", href: "/services/voice-ai-agents" },
    { label: "How it works", href: "/how-it-works" },
  ],
};

/** Primary home-services URL (HVAC, plumbing, detailing). */
export const HOME_SERVICES_PAGE: SeoLandingContent = {
  path: "/industries/home-services",
  title: "AI Receptionist for Tradies and Home Services",
  description:
    "An AI receptionist for tradies. Sara answers while you’re on the tools, takes the suburb and the job, and sends you a note so you can ring back.",
  badge: "Home services",
  h1: "AI receptionist for tradies and home services",
  lead: "You’re on a job. The phone rings. Sara answers, takes the suburb and the job, and sends you the details.",
  answerFirst:
    "An AI receptionist for tradies answers the calls you can’t take on site. Sara asks for the suburb and the job and sends you a note. You ring back when you’re free, already knowing what the caller needs.",
  sections: [
    {
      heading: "Heating and cooling calls",
      body: "Sara asks whether it’s a breakdown or a routine service, notes the type of system and the time the caller prefers, and passes it to you.",
    },
    {
      heading: "Plumbing and other home jobs",
      body: "Plumbing, cleaning and electrical calls often come in the evening or at the weekend. Sara takes the job details so you can follow up.",
    },
    {
      heading: "Urgent calls",
      body: "A burst-pipe call comes in while you’re under a sink. Sara follows the instructions you set, such as giving the caller your emergency number. She doesn’t give repair or safety advice.",
    },
  ],
  faqs: [
    {
      question: "Can Sara book a job for me?",
      answer:
        "Not yet. She notes the time the caller prefers and you confirm it when you ring back.",
    },
    {
      question: "Which trades does it suit?",
      answer:
        "Plumbers, electricians, heating and cooling, cleaners and mechanics. We’re starting with plumbers.",
    },
  ],
  bullets: [
    "Takes the suburb, the job and a number",
    "Covers evenings and weekends",
    "Follows your urgent-call instructions",
    "Built by Smart AI Solutions in Pakistan",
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
  title: "WhatsApp AI Agent for Small Business",
  description:
    "A WhatsApp assistant that answers common questions and passes the rest to you. Separate custom work, with a written quote before you decide.",
  badge: "WhatsApp AI",
  h1: "WhatsApp AI agent for small businesses",
  lead: "If customers message you more than they call, we can look at a WhatsApp assistant for you.",
  answerFirst:
    "A WhatsApp AI agent replies to common questions, collects what the customer needs and passes the conversation to you. This is separate custom work. It isn’t part of the Sara phone pilot.",
  sections: [
    {
      heading: "What it could do for you",
      body: "Answer questions about your hours, services and set prices, ask what the customer needs, and hand the chat to you with the details.",
    },
    {
      heading: "What we’d need to check",
      body: "WhatsApp has its own rules for business accounts and charges for some messages. We check your number, your country and the running costs before we quote.",
    },
    {
      heading: "How to start",
      body: "Tell us what people usually message you about. We’ll say whether an assistant would help, or whether saved replies in the WhatsApp Business app are enough.",
      link: { label: "Ask us about WhatsApp", href: "/contact#enquiry" },
    },
  ],
  bullets: [
    "Answers from information you approve",
    "Passes the conversation to you",
    "A written quote before you decide",
    "No charge for the first call",
  ],
  faqs: [
    {
      question: "Is WhatsApp included in Sara’s price?",
      answer:
        "No. Sara’s price covers phone calls. A WhatsApp assistant is quoted separately.",
    },
  ],
  related: [
    { label: "AI receptionist", href: "/services/ai-receptionist" },
    { label: "AI voice agent", href: "/services/voice-ai-agents" },
    { label: "Hear a sample call", href: "/#talk-to-sara" },
    { label: "Pricing", href: "/pricing" },
  ],
};

export const HOW_IT_WORKS_PAGE: SeoLandingContent = {
  path: "/how-it-works",
  title: "How an AI Receptionist Works | Smart AI Solutions",
  description:
    "How Sara works: you forward the calls you can’t answer, she asks your questions and sends you a note, and you ring the customer back.",
  badge: "How it works",
  h1: "How the AI receptionist works",
  lead: "You keep your number. Sara takes the details. You ring back.",
  answerFirst:
    "You forward the calls you can’t answer to Sara. She says she’s an AI assistant, asks the questions you chose and sends you a note. You ring the customer back and agree the job yourself.",
  sections: [
    {
      heading: "1. You forward the call",
      body: "Your customer rings your usual number. If you’re busy or don’t pick up, the call goes to Sara. We check that your phone provider supports this before you pay.",
    },
    {
      heading: "2. Sara asks",
      body: "“Hi, you’ve reached your business. I’m Sara, an AI assistant. The team is busy right now, so I’ll take the details for them. What can I help with?” Then she asks the questions you chose.",
    },
    {
      heading: "3. You ring back",
      body: "You get a short note with the name, the number, the job and the best time to call. You decide who to ring first.",
    },
  ],
  bullets: [
    "You hear test calls before we start",
    "You choose the questions",
    "You choose when Sara picks up",
    "You confirm every job yourself",
  ],
  related: [
    { label: "AI voice agent", href: "/services/voice-ai-agents" },
    { label: "Pricing", href: "/pricing" },
    { label: "FAQ", href: "/faq" },
    { label: "Book a call", href: "/contact#book" },
  ],
};

export const NZ_PAGE: SeoLandingContent = {
  path: "/ai-receptionist-nz",
  title: "AI Receptionist NZ for Small Businesses",
  description:
    "Sara is an AI receptionist for New Zealand trades and small businesses. She answers the calls you miss, takes the details and sends you a note.",
  badge: "AI receptionist NZ",
  h1: "AI receptionist for New Zealand businesses",
  lead: "Sara answers when you can’t, asks the questions you choose and sends you the details.",
  answerFirst:
    "Smart AI Solutions sets up Sara, an AI receptionist, for small businesses in New Zealand. You divert the calls you can’t answer. Sara speaks with the caller, asks your questions and sends you a note. We do this remotely from Pakistan.",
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
      body: `${SARA_PRICE_FULL} Those are US dollars.`,
      link: { label: "Compare NZ prices", href: "/ai-receptionist-cost" },
    },
    {
      heading: "Who sets it up",
      body: "We’re a two-person team in Pakistan. We don’t have a New Zealand office. You’ll talk to the people who build your setup, by phone, email or WhatsApp.",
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
      question: "Do callers know that Sara is an AI?",
      answer:
        "Yes. She says so at the start of the call. Your privacy statement should also explain how you handle call details.",
    },
    {
      question: "Which New Zealand businesses is Sara for?",
      answer:
        "Businesses that miss calls while they work, such as plumbers, electricians, heat pump installers, mechanics and cleaners. We’re starting with plumbers.",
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
 * Every other provider's price here was read on that provider's own website on
 * the `checked` date. Read them again before changing that date.
 */
export const COST_PAGE: SeoLandingContent = {
  path: "/ai-receptionist-cost",
  title: "AI Receptionist Cost in NZ: What You’ll Pay",
  description:
    "AI receptionist prices in NZ run from about NZ$80 to NZ$730 a month. See what changes the price, how to work out your minutes, and what Sara costs.",
  badge: "Cost guide",
  h1: "How much does an AI receptionist cost in NZ?",
  lead: "Real published prices, what changes them, and how to work out if it pays for itself.",
  answerFirst: `Seven New Zealand providers we checked publish prices from NZ$79.99 to about NZ$730 a month. Setup runs from free to about NZ$1,500. Our own receptionist, Sara, is priced in US dollars. ${SARA_PRICE_LINE}`,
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
      body: `${SARA_PRICE_FULL} That’s in US dollars, and US$1 was about NZ$1.87 on 31 December 2026. So our ${SARA_PLANS[1].minutes}-minute plan is about NZ$${Math.round(SARA_PLANS[1].monthlyNow * 1.8728)} a month with the offer, which is more than some of the plans above. Some of those also book jobs, which Sara doesn’t do yet. With us, we set her up, test her and make the changes for you.`,
      link: { label: "See what’s included", href: "/pricing" },
    },
    {
      heading: "AI receptionist or human answering service?",
      body: "A person is better for long, sensitive or unusual calls. An AI receptionist suits short calls that follow a pattern, such as quote requests, at any hour. Some businesses use both.",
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

import type { FaqItem } from "@/lib/types";

/**
 * AEO / answer-engine content — short, quotable, conversion-focused.
 * FAQ answers are written to stand alone in AI Overviews and ChatGPT citations.
 */

export const HOME_FAQ_ITEMS: FaqItem[] = [
  {
    question: "What is an AI receptionist?",
    answer:
      "An AI receptionist is software that answers your business phone in a natural voice, handles common questions, and can book appointments into your live calendar — including after hours, when a human front desk is closed.",
  },
  {
    question: "Can AI book appointments?",
    answer:
      "Yes. Sara checks real availability, books the slot while the caller is on the line, and sends an SMS confirmation so the customer leaves with a confirmed time — not a voicemail promise.",
  },
  {
    question: "How does an AI voice agent work?",
    answer:
      "The caller dials your number as usual. Sara greets them, understands what they need, negotiates a time against your calendar, books it, and texts the confirmation. Urgent or complex calls can hand off to a person with the transcript attached.",
  },
  {
    question: "How do I never miss a booking call?",
    answer:
      "Put an after-hours AI answering service on your existing line. Sara answers on the first rings nights and weekends, books the job, and texts confirmation — so callers don’t hang up or call a competitor.",
  },
];

export const AEO_FAQ_ITEMS: FaqItem[] = [
  ...HOME_FAQ_ITEMS,
  {
    question: "What is the cost of an AI receptionist?",
    answer:
      "Smart AI Solutions scopes every build under $1,000 for starter packages, plus a monthly run cost that scales with call minutes. After a free 30-minute discovery call we send a fixed quote — and we’ll say if your volume is too low to be worth it.",
  },
  {
    question: "Is there an AI phone agent for dental practices?",
    answer:
      "Yes. Sara is built for clinics: after-hours cleaning and appointment requests, calendar booking, and SMS confirmation — so patients aren’t left on voicemail during procedures or overnight.",
  },
  {
    question: "Can AI handle salon and gym booking calls?",
    answer:
      "Yes. Sara books tours, memberships, cuts, and appointments against your real calendar, corrects impossible times (like 10 PM when you’re closed), and texts confirmation so chairs and trainers stay full.",
  },
  {
    question: "Do you offer an AI phone agent in New Zealand?",
    answer:
      "Smart AI Solutions is based in Palmerston North, New Zealand, and builds AI voice agents for NZ businesses and clients worldwide. Sara works on your existing number with calendar and SMS confirmation.",
  },
  {
    question: "Does the AI text booking confirmation?",
    answer:
      "Yes. After Sara books the appointment, the caller gets an SMS with the time and details — so you wake up to a confirmed day, not a pile of voicemails.",
  },
  {
    question: "What is Sara AI voice agent?",
    answer:
      "Sara is Smart AI Solutions’ AI voice agent: she answers after hours, books appointments live, and texts confirmations for clinics, salons, gyms, trades, and other booking businesses. You can hear a real demo on smartaisolutions.com.",
  },
  {
    question: "AI answering service vs human receptionist — what’s the difference?",
    answer:
      "A human receptionist is limited to shift hours and one call at a time. An AI answering service covers nights and weekends, books into your calendar automatically, and costs a fraction of overnight staff — while still handing complex calls to a person when needed.",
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
  sections: { heading: string; body: string }[];
  bullets?: string[];
  faqs?: FaqItem[];
  related: { label: string; href: string }[];
};

export const VOICE_AI_PAGE: SeoLandingContent = {
  path: "/services/voice-ai-agents",
  title: "AI Voice Agents That Book Appointments",
  description:
    "AI voice agents for business that answer after hours, book appointments live, and text confirmation. Built for clinics, salons, gyms & trades.",
  badge: "Voice AI",
  h1: "AI voice agents that never miss the call",
  lead: "Sara answers your phone after hours, books the job into your live calendar, and texts confirmation — so you stop losing bookings overnight.",
  answerFirst:
    "An AI voice agent is a phone agent that speaks naturally, understands callers, and can book appointments without a human on the line.",
  sections: [
    {
      heading: "After-hours AI call handling",
      body: "Nights and weekends are when many booking calls arrive — and when most small businesses miss them. Sara answers on the first rings as your AI phone agent, so callers don’t hang up.",
    },
    {
      heading: "Live calendar booking",
      body: "She checks real availability, negotiates a sensible time, and writes the appointment while the caller is still on the phone. No callback. No double-booking.",
    },
    {
      heading: "SMS confirmation every time",
      body: "The caller leaves with a text confirmation. You wake up to a full day — not a voicemail inbox.",
    },
  ],
  bullets: [
    "AI voice agents for small business",
    "Works on your existing number",
    "Dental, salon, gym, trades & clinics",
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
  ],
  related: [
    { label: "AI receptionist", href: "/services/ai-receptionist" },
    { label: "How it works", href: "/how-it-works" },
    { label: "Pricing", href: "/pricing" },
    { label: "Talk to Sara", href: "/#talk-to-sara" },
  ],
};

export const AI_RECEPTIONIST_PAGE: SeoLandingContent = {
  path: "/services/ai-receptionist",
  title: "AI Receptionist for Small Business",
  description:
    "24/7 AI receptionist and after-hours AI answering service that books appointments and texts confirmation. Never miss another booking call.",
  badge: "AI Receptionist",
  h1: "AI receptionist for small business",
  lead: "A virtual receptionist that answers after hours, books appointments, and texts confirmation — without overnight staff.",
  answerFirst:
    "An AI receptionist answers your business phone like a front desk: greets callers, books appointments, and confirms by SMS — day or night.",
  sections: [
    {
      heading: "24/7 AI receptionist coverage",
      body: "Stop missing calls when you’re closed or with a customer. Your AI virtual receptionist picks up, captures the request, and books when it can.",
    },
    {
      heading: "After-hours AI answering service",
      body: "Ideal for clinics, salons, gyms, and trades that can’t staff nights. Sara is the AI that answers the phone after hours and keeps the calendar filling.",
    },
    {
      heading: "Built for booking businesses",
      body: "Not a generic chatbot. Designed around appointment booking, calendar truth, and SMS confirmation — the jobs that protect revenue.",
    },
  ],
  bullets: [
    "AI receptionist that books appointments",
    "After-hours and weekend coverage",
    "SMS booking confirmation",
    "From Smart AI Solutions, New Zealand",
  ],
  faqs: [
    {
      question: "Is an AI receptionist good for small business?",
      answer:
        "Yes — especially if missed calls cost you jobs. An AI answering service covers nights and weekends at a fraction of human overnight staffing, while booking into your real calendar.",
    },
  ],
  related: [
    { label: "AI voice agents", href: "/services/voice-ai-agents" },
    { label: "Dental", href: "/industries/dental" },
    { label: "Salons & gyms", href: "/industries/salons-gyms" },
    { label: "Trades", href: "/industries/trades" },
  ],
};

export const DENTAL_PAGE: SeoLandingContent = {
  path: "/industries/dental",
  title: "AI Phone Agent for Dental Practices",
  description:
    "Best AI voice agent for dental practices: after-hours booking, live calendar, SMS confirmation. Stop missing patient calls overnight.",
  badge: "Dental & clinics",
  h1: "AI phone agent for dental practices",
  lead: "Patients call after hours. Sara answers, books the cleaning or consult, and texts confirmation — while your team is offline.",
  answerFirst:
    "An AI phone agent for dental practices answers after-hours calls, books against the practice calendar, and sends SMS confirmation so patients aren’t left on voicemail.",
  sections: [
    {
      heading: "Never miss a dental booking call",
      body: "During procedures and overnight, callers often hang up. Sara picks up as your AI receptionist for the clinic and locks the appointment.",
    },
    {
      heading: "Real practice calendar",
      body: "She won’t book 10 PM when you’re closed. She negotiates a real slot and confirms by text — the same flow you can hear in Talk to Sara.",
    },
  ],
  bullets: [
    "After-hours dental appointment booking",
    "Cleaning and consult requests",
    "SMS confirmation to the patient",
    "Fits physio and medical clinics too",
  ],
  related: [
    { label: "AI receptionist", href: "/services/ai-receptionist" },
    { label: "Talk to Sara (Dental demo)", href: "/#talk-to-sara" },
    { label: "Pricing", href: "/pricing" },
  ],
};

export const SALONS_GYMS_PAGE: SeoLandingContent = {
  path: "/industries/salons-gyms",
  title: "AI Booking Agent for Salons & Gyms",
  description:
    "AI phone agent for salons and gyms — book cuts, tours, and memberships after hours with live calendar and SMS confirmation.",
  badge: "Salons & gyms",
  h1: "AI that books salons and gyms after hours",
  lead: "Tours, memberships, and cuts don’t wait for opening hours. Sara answers, books the slot, and texts confirmation.",
  answerFirst:
    "An AI booking agent for salons and gyms answers after-hours calls, books against your live calendar, and texts confirmation so chairs and trainers stay full.",
  sections: [
    {
      heading: "Salon AI receptionist",
      body: "Callers wanting a cut or style get a real appointment — not a voicemail. Sara corrects impossible times and holds the stylist’s calendar.",
    },
    {
      heading: "Gym tour and membership calls",
      body: "After-hours tour requests convert when someone answers. Sara books the walkthrough and confirms by SMS.",
    },
  ],
  bullets: [
    "AI phone agent for salons",
    "Gym tour and membership booking",
    "One calendar, fewer double-books",
    "Hear the Gym and Salon demos on the homepage",
  ],
  related: [
    { label: "Voice AI agents", href: "/services/voice-ai-agents" },
    { label: "Talk to Sara", href: "/#talk-to-sara" },
    { label: "How it works", href: "/how-it-works" },
  ],
};

export const TRADES_PAGE: SeoLandingContent = {
  path: "/industries/trades",
  title: "AI Phone Agent for Trades & Home Services",
  description:
    "AI call handling for HVAC, car wash, carpet cleaning and trades. After-hours booking into your calendar with SMS confirmation.",
  badge: "Trades & home services",
  h1: "AI phone agent for trades",
  lead: "You’re on a job. The phone rings. Sara answers, captures the work, books the visit, and texts confirmation.",
  answerFirst:
    "An AI phone agent for trades answers while you’re on-site, books service calls against your calendar, and texts confirmation so after-hours jobs don’t go to a competitor.",
  sections: [
    {
      heading: "HVAC and emergency-style calls",
      body: "After-hours AC and service requests need a bookable daytime slot. Sara negotiates hours and locks the tech visit.",
    },
    {
      heading: "Detailing, carpet & home services",
      body: "Car wash detailing and carpet cleaning booking calls convert when someone answers nights and weekends — Sara does that on your line.",
    },
  ],
  bullets: [
    "AI call handling for trades",
    "HVAC, detailing, carpet cleaning",
    "Live calendar + SMS confirmation",
    "Built by Smart AI Solutions (NZ, worldwide)",
  ],
  related: [
    { label: "AI receptionist", href: "/services/ai-receptionist" },
    { label: "Talk to Sara", href: "/#talk-to-sara" },
    { label: "Pricing", href: "/pricing" },
  ],
};

export const HOW_IT_WORKS_PAGE: SeoLandingContent = {
  path: "/how-it-works",
  title: "How Our AI Voice Agent Works",
  description:
    "How Sara works: answer the call, book the appointment live, text confirmation. Simple AI call handling for booking businesses.",
  badge: "How it works",
  h1: "How Sara books the call",
  lead: "Three steps. No new phone number required. You keep control of the calendar.",
  answerFirst:
    "Sara answers the phone, books against your live calendar, and texts confirmation — then hands off to a human when the caller needs one.",
  sections: [
    {
      heading: "1. Answer",
      body: "Caller dials your business. Sara greets them as your AI receptionist and understands what they need — booking, reschedule, or a message.",
    },
    {
      heading: "2. Book",
      body: "She checks availability, negotiates a real time (not when you’re closed), and writes the appointment into your calendar.",
    },
    {
      heading: "3. Confirm",
      body: "SMS goes to the caller. You get a filled day. Complex or angry calls transfer with context attached.",
    },
  ],
  bullets: [
    "Usually live in 2–4 weeks",
    "Calendar + SMS integrations",
    "Demo every industry flow on the homepage",
    "Free discovery call to scope fit",
  ],
  related: [
    { label: "Voice AI agents", href: "/services/voice-ai-agents" },
    { label: "Pricing", href: "/pricing" },
    { label: "FAQ", href: "/faq" },
    { label: "Book a call", href: "/contact" },
  ],
};

export const PRICING_PAGE: SeoLandingContent = {
  path: "/pricing",
  title: "AI Receptionist Pricing",
  description:
    "AI receptionist and voice agent packages under $1,000 to start. Book a free discovery call for a fixed quote from Smart AI Solutions.",
  badge: "Pricing",
  h1: "Simple pricing for AI that answers",
  lead: "Starter builds stay under $1,000. Monthly run cost scales with call minutes. No surprise invoices.",
  answerFirst:
    "Smart AI Solutions scopes AI receptionist builds under $1,000 for starter packages, then a monthly run fee based on call volume — quoted after a free discovery call.",
  sections: [
    {
      heading: "Starter → Pro (all under $1,000)",
      body: "Under $250 · $250–$500 · $500–$750 · $750–$1,000. We match the package to the job: message-taking vs live calendar booking vs multi-business flows.",
    },
    {
      heading: "What you get",
      body: "Scoped build, calendar booking where included, SMS confirmation, and a clear monthly estimate for minutes. Fully managed options available.",
    },
    {
      heading: "Next step",
      body: "Book a free 30-minute discovery call. We’ll say honestly if AI voice is worth it for your call volume — and send a fixed quote.",
    },
  ],
  bullets: [
    "Fixed quote after discovery",
    "No long-term lock-in required to start",
    "NZ-based, available worldwide",
    "Talk to Sara demo before you buy",
  ],
  related: [
    { label: "Contact", href: "/contact" },
    { label: "How it works", href: "/how-it-works" },
    { label: "FAQ", href: "/faq" },
  ],
};

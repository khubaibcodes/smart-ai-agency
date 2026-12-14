import type { FaqItem } from "@/lib/types";

/**
 * AEO / answer-engine content — short, quotable, conversion-focused.
 * FAQ answers are written to stand alone in AI Overviews and ChatGPT citations.
 */

export const HOME_FAQ_ITEMS: FaqItem[] = [
  {
    question: "What is an AI voice receptionist?",
    answer:
      "An AI voice receptionist is software that answers your business phone in a natural voice, handles common questions, and books appointments into your live calendar — including after hours, when a human front desk is closed.",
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
    question: "Is there an AI voice agent for dental practices?",
    answer:
      "Yes. Sara is an AI voice receptionist for dental offices: after-hours cleanings and appointments, live calendar booking, and SMS confirmation so patients aren’t left on voicemail overnight.",
  },
  {
    question: "Do you offer an AI answering service for HVAC and plumbing?",
    answer:
      "Yes. Sara answers after-hours HVAC and plumbing calls, books jobs into your calendar for daytime visits, and texts confirmation — so nights and weekends don’t go to a competitor.",
  },
  {
    question: "Can AI handle salon and gym booking calls?",
    answer:
      "Yes. Sara books tours, memberships, cuts, and appointments against your real calendar, corrects impossible times, and texts confirmation so chairs and trainers stay full.",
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
      "Sara is Smart AI Solutions’ AI voice receptionist: she answers after hours, books appointments live, and texts confirmations for clinics, salons, gyms, HVAC, plumbing, and other booking businesses.",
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
  sections: { heading: string; body: string }[];
  bullets?: string[];
  faqs?: FaqItem[];
  related: { label: string; href: string }[];
};

export const VOICE_AI_PAGE: SeoLandingContent = {
  path: "/services/voice-ai-agents",
  title: "AI Voice Agents That Book Appointments",
  description:
    "AI voice agents that answer after hours, book appointments live, and text confirmation. Built for clinics, salons, gyms, HVAC & home services.",
  badge: "AI Voice Agents",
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
    "Best AI voice agent for small business workflows",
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
  title: "AI Voice Receptionist | 24/7 AI Voice Agent That Books Appointments",
  description:
    "AI voice receptionist that answers every call, books appointments in real time, and sends SMS confirmations. Perfect for dental, HVAC, salons, and home service businesses.",
  badge: "AI Voice Receptionist",
  h1: "24/7 AI voice receptionist that books appointments",
  lead: "An AI virtual receptionist that answers after hours, books into your live calendar, and texts confirmation — without overnight staff.",
  answerFirst:
    "An AI voice receptionist answers your business phone like a front desk: greets callers, books appointments in real time, and confirms by SMS — day or night.",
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
      question: "Is an AI voice receptionist good for small business?",
      answer:
        "Yes — especially if missed calls cost you jobs. An AI answering service covers nights and weekends at a fraction of human overnight staffing, while booking into your real calendar.",
    },
  ],
  related: [
    { label: "AI voice agents", href: "/services/voice-ai-agents" },
    { label: "Dental", href: "/industries/dental" },
    { label: "Home services", href: "/industries/home-services" },
    { label: "Salons & gyms", href: "/industries/salons-gyms" },
  ],
};

export const DENTAL_PAGE: SeoLandingContent = {
  path: "/industries/dental",
  title: "AI Voice Receptionist for Dental Practices | Never Miss a Booking",
  description:
    "AI voice agent for dental offices. Answers after-hours calls, books cleanings and appointments live, and texts confirmation so you never lose a patient.",
  badge: "Dental & clinics",
  h1: "AI voice receptionist for dental practices",
  lead: "Patients call after hours. Sara answers, books the cleaning or consult, and texts confirmation — while your team is offline.",
  answerFirst:
    "An AI voice receptionist for dental practices answers after-hours calls, books against the practice calendar, and sends SMS confirmation so patients aren’t left on voicemail.",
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
    "AI receptionist for dental offices",
    "Cleaning and consult booking",
    "SMS confirmation to the patient",
    "Fits physio and medical clinics too",
  ],
  related: [
    { label: "AI voice receptionist", href: "/services/ai-receptionist" },
    { label: "Talk to Sara (Dental demo)", href: "/#talk-to-sara" },
    { label: "Pricing", href: "/pricing" },
  ],
};

export const SALONS_GYMS_PAGE: SeoLandingContent = {
  path: "/industries/salons-gyms",
  title: "AI Voice Receptionist for Salons & Gyms | Book Appointments 24/7",
  description:
    "AI voice agent for salons and gyms. Answers the phone, books memberships and appointments live, and sends confirmation texts automatically.",
  badge: "Salons & gyms",
  h1: "AI voice receptionist for salons & gyms",
  lead: "Tours, memberships, and cuts don’t wait for opening hours. Sara answers, books the slot, and texts confirmation.",
  answerFirst:
    "An AI voice receptionist for salons and gyms answers after-hours calls, books against your live calendar, and texts confirmation so chairs and trainers stay full.",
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
    "AI receptionist for salons",
    "Gym tour and membership booking",
    "One calendar, fewer double-books",
    "Hear the Gym and Salon demos on the homepage",
  ],
  related: [
    { label: "AI voice agents", href: "/services/voice-ai-agents" },
    { label: "Talk to Sara", href: "/#talk-to-sara" },
    { label: "How it works", href: "/how-it-works" },
  ],
};

/** Primary home-services URL (HVAC, plumbing, detailing). */
export const HOME_SERVICES_PAGE: SeoLandingContent = {
  path: "/industries/home-services",
  title: "AI Voice Receptionist for HVAC & Plumbing | Book Jobs After Hours",
  description:
    "AI answering service for HVAC and plumbing companies. Answers every call, books jobs into your calendar, and confirms by SMS — even nights and weekends.",
  badge: "Home services",
  h1: "AI voice receptionist for HVAC & plumbing",
  lead: "You’re on a job. The phone rings. Sara answers, captures the work, books the visit, and texts confirmation.",
  answerFirst:
    "An AI answering service for HVAC and plumbing answers while you’re on-site, books jobs against your calendar, and texts confirmation so after-hours calls don’t go to a competitor.",
  sections: [
    {
      heading: "HVAC after-hours booking",
      body: "AC and heating calls at night need a bookable daytime slot. Sara negotiates hours and locks the tech visit before the caller hangs up.",
    },
    {
      heading: "Plumbing and home service jobs",
      body: "Plumbing, detailing, carpet cleaning, and other home-service booking calls convert when someone answers nights and weekends — Sara does that on your line.",
    },
  ],
  bullets: [
    "AI receptionist for HVAC & plumbing",
    "AI voice agent for home services",
    "Live calendar + SMS confirmation",
    "Built by Smart AI Solutions (NZ, worldwide)",
  ],
  related: [
    { label: "AI voice receptionist", href: "/services/ai-receptionist" },
    { label: "Talk to Sara", href: "/#talk-to-sara" },
    { label: "Pricing", href: "/pricing" },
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
  title: "How Our AI Voice Receptionist Works",
  description:
    "How Sara works: answer the call, book the appointment live, text confirmation. Simple AI voice agent flow for booking businesses.",
  badge: "How it works",
  h1: "How Sara books the call",
  lead: "Three steps. No new phone number required. You keep control of the calendar.",
  answerFirst:
    "Sara answers the phone, books against your live calendar, and texts confirmation — then hands off to a human when the caller needs one.",
  sections: [
    {
      heading: "1. Answer",
      body: "Caller dials your business. Sara greets them as your AI voice receptionist and understands what they need — booking, reschedule, or a message.",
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
    { label: "AI voice agents", href: "/services/voice-ai-agents" },
    { label: "Pricing", href: "/pricing" },
    { label: "FAQ", href: "/faq" },
    { label: "Book a call", href: "/contact" },
  ],
};

export const PRICING_PAGE: SeoLandingContent = {
  path: "/pricing",
  title: "AI Voice Receptionist Pricing",
  description:
    "AI voice receptionist and voice agent packages under $1,000 to start. Book a free discovery call for a fixed quote from Smart AI Solutions.",
  badge: "Pricing",
  h1: "Simple pricing for AI that answers",
  lead: "Starter builds stay under $1,000. Monthly run cost scales with call minutes. No surprise invoices.",
  answerFirst:
    "Smart AI Solutions scopes AI voice receptionist builds under $1,000 for starter packages, then a monthly run fee based on call volume — quoted after a free discovery call.",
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

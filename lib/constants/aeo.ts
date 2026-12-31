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
      "Smart AI Solutions is a remote team building AI voice agents for NZ businesses and clients worldwide. Sara works on your existing number with calendar and SMS confirmation.",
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
    "AI voice agents that answer after hours, book appointments live, and text confirmation. Built for clinics, salons, gyms, HVAC & home services.",
  badge: "AI Voice Agents",
  h1: "AI voice agent that books the call",
  lead: "Sara is the AI voice agent from Smart AI Solutions. She answers after hours, books the job, and texts confirmation.",
  answerFirst:
    "An AI voice agent speaks with the caller, understands the request, and books the appointment without a person on the line. Smart AI Solutions’ agent, Sara, works as an AI receptionist for small businesses: she answers after hours, checks the live calendar, and texts confirmation.",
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
    {
      question: "Is an AI voice agent the same as an AI receptionist?",
      answer:
        "On this site they do the same job. The AI voice agent answers the phone. The AI receptionist books the appointment and confirms it by text.",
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
    "An AI receptionist for small businesses that answers calls you can’t take, books appointments and texts the caller. Built for trades, clinics and salons.",
  badge: "AI Voice Receptionist",
  h1: "AI receptionist for small businesses",
  lead: "Smart AI Solutions’ AI receptionist answers when you cannot, books the time, and texts confirmation.",
  answerFirst:
    "An AI receptionist from Smart AI Solutions answers your business phone like a front desk. It greets the caller, books the appointment in real time, and confirms by SMS — including after hours, when a small team is with a customer or the office is closed.",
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
        "Yes. Sara checks live availability, books the slot while the caller is still on the line, and sends an SMS confirmation.",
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
    { label: "Dental", href: "/industries/dental" },
    { label: "Home services", href: "/industries/home-services" },
    { label: "Salons & gyms", href: "/industries/salons-gyms" },
  ],
};

export const DENTAL_PAGE: SeoLandingContent = {
  path: "/industries/dental",
  title: "AI Receptionist for Dental Practices",
  description:
    "AI voice agent for dental offices. Answers after-hours calls, books cleanings and appointments live, and texts confirmation so you never lose a patient.",
  badge: "Dental & clinics",
  h1: "AI voice receptionist for dental practices",
  lead: "Patients call after hours. Sara answers, books the cleaning or consult, and texts confirmation — while your team is offline.",
  answerFirst:
    "An AI receptionist for dental practices, from Smart AI Solutions, answers after-hours calls, books against the practice calendar, and sends SMS confirmation so patients are not left on voicemail.",
  sections: [
    {
      heading: "Never miss a dental booking call",
      body: "During procedures and overnight, callers often hang up. Sara picks up as your AI receptionist for the clinic and locks the appointment.",
    },
    {
      heading: "Real practice calendar",
      body: "She won’t book 10 PM when you’re closed. She negotiates a real slot and confirms by text — the same flow you can hear in Talk to Sara.",
    },
    {
      heading: "A typical after-hours call",
      body: "A patient calls at 7:40 pm for a cleaning. Sara offers the next open morning, books it, and texts the time before they hang up.",
    },
  ],
  faqs: [
    {
      question: "Can an AI receptionist book dental appointments?",
      answer:
        "Yes. Sara books cleanings and consults against the practice calendar and texts the patient a confirmation.",
    },
    {
      question: "What happens if the dental call is urgent?",
      answer:
        "Sara captures the details and hands the call to a person when it is outside a normal booking.",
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
    { label: "Sara for dentists", href: "/ai-receptionist-for-dentists" },
    { label: "Sara for physiotherapists", href: "/ai-receptionist-for-physiotherapists" },
    { label: "Pricing", href: "/pricing" },
  ],
};

export const SALONS_GYMS_PAGE: SeoLandingContent = {
  path: "/industries/salons-gyms",
  title: "AI Receptionist for Salons and Gyms",
  description:
    "AI voice agent for salons and gyms. Answers the phone, books memberships and appointments live, and sends confirmation texts automatically.",
  badge: "Salons & gyms",
  h1: "AI voice receptionist for salons & gyms",
  lead: "Tours, memberships, and cuts don’t wait for opening hours. Sara answers, books the slot, and texts confirmation.",
  answerFirst:
    "An AI receptionist for salons and gyms, from Smart AI Solutions, answers after-hours calls, books against your live calendar, and texts confirmation so chairs and trainers stay full.",
  sections: [
    {
      heading: "Salon AI receptionist",
      body: "Callers wanting a cut or style get a real appointment — not a voicemail. Sara corrects impossible times and holds the stylist’s calendar.",
    },
    {
      heading: "Gym tour and membership calls",
      body: "After-hours tour requests convert when someone answers. Sara books the walkthrough and confirms by SMS.",
    },
    {
      heading: "A typical booking",
      body: "Someone calls after close for a Friday cut. Sara checks the stylist’s calendar, books 3 pm, and texts the confirmation.",
    },
  ],
  faqs: [
    {
      question: "Can an AI receptionist book salon appointments?",
      answer:
        "Yes. Sara books cuts and color against the live calendar and texts the client the time.",
    },
    {
      question: "Can it book gym tours after hours?",
      answer:
        "Yes. After-hours tour and membership calls get a real slot and an SMS confirmation instead of voicemail.",
    },
  ],
  bullets: [
    "AI receptionist for salons",
    "Gym tour and membership booking",
    "One calendar, fewer double-books",
    "Hear the Gym and Salon demos on the homepage",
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
  lead: "You’re on a job. The phone rings. Sara answers, captures the work, books the visit, and texts confirmation.",
  answerFirst:
    "An AI receptionist for tradies answers the calls you can’t take on site. Sara, from Smart AI Solutions, asks for the suburb and the job, sends you the details, and can book a visit when your calendar is connected.",
  sections: [
    {
      heading: "HVAC after-hours booking",
      body: "AC and heating calls at night need a bookable daytime slot. Sara negotiates hours and locks the tech visit before the caller hangs up.",
    },
    {
      heading: "Plumbing and home service jobs",
      body: "Plumbing, detailing, carpet cleaning, and other home-service booking calls convert when someone answers nights and weekends — Sara does that on your line.",
    },
    {
      heading: "A typical job call",
      body: "A burst-pipe call comes in while you are under a sink. Sara books the next visit for 2:30 pm and texts the address and time.",
    },
  ],
  faqs: [
    {
      question: "Can an AI answering service book HVAC jobs?",
      answer:
        "Yes. Sara takes the after-hours repair call, books a daytime visit on your calendar, and texts confirmation.",
    },
    {
      question: "Does it work for plumbing and other home services?",
      answer:
        "Yes. Plumbing, detailing, and similar booking calls are handled the same way: answer, book the job, confirm by SMS.",
    },
  ],
  bullets: [
    "AI receptionist for HVAC & plumbing",
    "AI voice agent for home services",
    "Live calendar + SMS confirmation",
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
    "How the Smart AI Solutions AI receptionist works: answer the call, book the appointment, text confirmation. A simple AI voice agent flow.",
  badge: "How it works",
  h1: "How the AI receptionist books the call",
  lead: "Three steps. No new phone number. You keep the calendar.",
  answerFirst:
    "An AI receptionist from Smart AI Solutions answers the phone, books against your live calendar, and texts confirmation. A person still takes the call when the caller needs one.",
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

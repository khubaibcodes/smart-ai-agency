import type {
  ClaudeOffering,
  IconName,
  MissionValue,
  ResourceCard,
  ServiceHighlight,
  SystemFlowNode,
  TeamMember,
  FaqItem,
} from "@/lib/types";
import { SERVICES } from "./services";

/**
 * Which services lead the homepage. Voice, messaging and email first —
 * they're what prospective clients ask for by name; websites sits second as
 * the flagship build offering. The bento grid sizes tiles by position, so the
 * order here is a layout decision as well as an editorial one, and the count
 * must match the SPANS list in BentoServices (currently seven).
 */
const HOME_SERVICE_IDS = [
  "voice",
  "websites",
  "whatsapp",
  "email",
  "rag",
  "managed",
  "automation",
] as const;

/**
 * The websites tile is the discoverable entry point; the deep-dive is the
 * "AI Websites, Fully Booked" section further down the same page, so it links
 * to that anchor rather than the services page.
 */
const HOME_SERVICE_HREF_OVERRIDES: Record<string, string> = {
  voice: "/services/voice-ai-agents",
  whatsapp: "/services/whatsapp-ai-agents",
  websites: "/services#websites",
};

export const HOME_SERVICE_HIGHLIGHTS: ServiceHighlight[] = HOME_SERVICE_IDS.map((id) => {
  const service = SERVICES.find((item) => item.id === id)!;
  return {
    id: service.id,
    icon: service.icon as IconName,
    title: service.title,
    description: service.short,
    href: HOME_SERVICE_HREF_OVERRIDES[service.id] ?? `/services#${service.id}`,
  };
});

/** SEO landings for flagship offerings; everything else stays on /services#id. */
const CATALOG_HREF_OVERRIDES: Record<string, string> = {
  voice: "/services/voice-ai-agents",
  whatsapp: "/services/whatsapp-ai-agents",
};

/** Full catalogue chip strip — proves breadth without another card wall. */
export const SOLUTION_CATALOG = SERVICES.map((service) => ({
  id: service.id,
  label: service.title,
  href: CATALOG_HREF_OVERRIDES[service.id] ?? `/services#${service.id}`,
}));

/** Industry + offer hubs for internal linking on /services. */
export const SEO_HUB_LINKS = [
  { label: "AI Voice Agents", href: "/services/voice-ai-agents" },
  { label: "AI Voice Receptionist", href: "/services/ai-receptionist" },
  { label: "AI Receptionist NZ", href: "/ai-receptionist-nz" },
  { label: "AI Receptionist Cost", href: "/ai-receptionist-cost" },
  { label: "WhatsApp AI Agents", href: "/services/whatsapp-ai-agents" },
  { label: "Dental", href: "/ai-receptionist-for-dentists" },
  { label: "Home services", href: "/industries/home-services" },
  { label: "Gyms & studios", href: "/industries/salons-gyms" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Pricing", href: "/pricing" },
  { label: "FAQ", href: "/faq" },
] as const;

/**
 * Homepage hero copy.
 *
 * Written for a business owner scanning for ten seconds, not an engineer.
 * Lead with who it's for (every business), then the concrete outcomes.
 */
export const HOME_HERO = {
  eyebrow: "AI Solutions for Every Business · Worldwide",
  /** Each line animates in separately. Last line renders in the amber gradient. */
  headline: ["AI that answers,", "books,", "and runs the busywork."],
  subtitle:
    "Voice, WhatsApp, email, websites, documents, and workflows — one simple AI system for clinics, trades, salons, offices, and everyone in between.",
  primaryCta: { label: "Book a Free Call", href: "/contact#book" },
  secondaryCta: { label: "See All Solutions", href: "/#services" },
} as const;

/**
 * The one sentence the whole site serves. Every section should be defensible
 * as an elaboration of this — if a section doesn't support it, it's the wrong
 * section.
 */
export const POSITIONING = {
  statement:
    "We build AI systems that run the parts of your business that used to need a person answering the phone, replying to messages, and booking the calendar.",
  /** Reframes the service list as one hire with several duties. */
  framing: {
    title: "Many solutions. One clear system.",
    body: "You don't need six separate tools fighting each other. We connect the channels your customers already use to the calendar, CRM, and documents you already trust — so work moves without you chasing it.",
    jobs: [
      "Answers the phone",
      "Replies on WhatsApp & SMS",
      "Clears the inbox",
      "Books the calendar",
      "Finds the document",
      "Automates the follow-up",
    ],
  },
} as const;

/**
 * Visual system map: channels → AI → your tools.
 * Keeps the homepage story readable for non-technical buyers.
 */
export const SYSTEM_FLOW = {
  badge: "Simple System",
  titleLead: "See how work",
  titleAccent: "flows",
  subtitle:
    "Customers reach you on the channels they already use. Our AI understands the request, takes the next step, and updates your tools — or hands off to your team.",
  channels: [
    { id: "phone", label: "Phone", icon: "mic" },
    { id: "whatsapp", label: "WhatsApp", icon: "message-circle" },
    { id: "email", label: "Email", icon: "mail" },
    { id: "web", label: "Website", icon: "globe" },
  ] as const satisfies readonly SystemFlowNode[],
  core: {
    label: "Smart AI",
    sublabel: "Understand · Act · Escalate",
  },
  systems: [
    { id: "calendar", label: "Calendar", icon: "workflow" },
    { id: "crm", label: "CRM", icon: "handshake" },
    { id: "docs", label: "Documents", icon: "file-text" },
    { id: "team", label: "Your team", icon: "bot" },
  ] as const satisfies readonly SystemFlowNode[],
  steps: [
    { title: "Listen", body: "Call, message, form, or email comes in." },
    { title: "Decide", body: "AI reads intent and checks your live data." },
    { title: "Do", body: "Books, replies, updates records, or alerts you." },
  ],
} as const;

/**
 * Header copy for the Claude section. Lives here rather than inline in the
 * component so model-name policy is enforced in one place — the previous
 * version hardcoded two model version strings directly in the JSX.
 */
export const CLAUDE_SECTION = {
  titleLead: "Built with",
  /** Rendered in the violet gradient. */
  titleAccent: "Claude API",
  titleTail: "— Anthropic's Most Advanced AI",
  subtitle:
    "We build on Anthropic's most advanced AI models, and keep every deployment current as new versions ship. Agents that cite their sources, admit what they don't know, and hand over to a person when the situation calls for it.",
} as const;

/**
 * No model version numbers here. Anthropic ships new models often enough that
 * any hardcoded name reads as dated within months — and a stale model name on
 * an AI agency's site is the first thing a technical buyer notices.
 */
export const CLAUDE_OFFERINGS: ClaudeOffering[] = [
  {
    title: "Chat Agents That Know Your Business",
    description:
      "Customer-facing and internal chat that actually understands context — holds a real conversation, remembers what was said, and hands over to a person the moment it should.",
    tags: ["Multi-turn", "Human handoff", "Slack / Teams"],
  },
  {
    title: "Document Intelligence",
    description:
      "Reads, summarises and reasons over contracts, reports and manuals, returning structured answers with the source attached — so nobody has to take the AI's word for it.",
    tags: ["PDF / Word / Excel", "Source citations", "Long documents"],
  },
  {
    title: "Agents That Take Action",
    description:
      "Not just answers. Agents that call your APIs, update records, chain multi-step work, and stop for human approval where the stakes justify it.",
    tags: ["Tool calling", "Multi-step", "API integration"],
  },
  {
    title: "Safety You Can Defend",
    description:
      "Anthropic builds Claude with safety as the product. We add the rest: guardrails, system prompts, data-handling policy, and an escalation path to a human.",
    tags: ["Guardrails", "GDPR ready", "Private deploy"],
  },
  {
    title: "Speaks Your Customers' Language",
    description:
      "Support agents, document processors and chatbots that switch language mid-conversation without losing the thread — useful whether you serve Auckland or Abu Dhabi.",
    tags: ["Multilingual", "Auto-detect", "Cultural context"],
  },
  {
    title: "Fits Your Existing Stack",
    description:
      "We integrate with the tools you already run — Slack, Teams, Notion, your CRM or a custom platform — with proper error handling and retries, not a demo script.",
    tags: ["SDK integration", "Slack / Teams", "Webhook ready"],
  },
];

/**
 * The former client stories (and the TESTIMONIALS array before them) were
 * removed entirely: no client had signed off on the write-ups, so they've been
 * replaced by clearly-labelled illustrative scenarios in
 * lib/constants/examples.ts. Verified stories return through the `Story` type
 * when a client approves one for public use.
 */

/**
 * Requestable resources.
 *
 * Two rules these cards kept breaking:
 *
 * 1. The CTA has to match what the click does. "Get the Guide" and "Read Case
 *    Study" both landed on the contact form, which reads as a bait-and-switch
 *    the moment the page loads. They're written and sent by a person, so the
 *    button says request — and `cta` phrasing must keep matching the
 *    destination if that ever changes.
 * 2. No unevidenced client story. The card here previously advertised a
 *    case study — "a mid-market company", "40 manual processes", "80% time
 *    savings", "what it cost, what it saved" — for a client engagement with no
 *    sign-off behind it. That is exactly what the Story type's `verified`
 *    field exists to prevent, and a resource card is not a loophole. It's been
 *    replaced with a breakdown of our own process, which we can stand behind
 *    without anyone's permission.
 */
export const RESOURCE_CARDS: ResourceCard[] = [
  {
    title: "Where to Start With AI",
    description:
      "The five jobs most businesses automate first, why they pay back fastest, and how to tell which one applies to you.",
    href: "/contact?topic=guide",
    cta: "Request the guide",
    icon: "file-text",
  },
  {
    title: "What a Build Actually Involves",
    description:
      "Scoping, build, integration, handover — what happens in each stage, what we need from you, and what it costs to keep running afterwards.",
    href: "/contact?topic=process",
    cta: "Request the breakdown",
    icon: "workflow",
  },
  {
    title: "Is Your Workflow Ready?",
    description:
      "A short audit checklist to run before you automate anything — the security, data and process questions worth answering first.",
    href: "/contact?topic=checklist",
    cta: "Request the checklist",
    icon: "lightbulb",
  },
];

/**
 * What `?topic=` on the contact link means.
 *
 * The resource CTAs promise a person will send something; this is what makes
 * that true rather than decorative. The contact form reads the topic, says
 * which resource is being requested, and pre-writes the message so the
 * enquiry arrives labelled instead of as another blank "get in touch".
 *
 * Keys must match the `href` query values in RESOURCE_CARDS above.
 */
export const RESOURCE_REQUESTS: Record<
  string,
  { label: string; service: string; message: string }
> = {
  guide: {
    label: "Where to Start With AI",
    service: "consulting",
    message:
      "I'd like the \"Where to Start With AI\" guide — the five jobs most businesses automate first.",
  },
  process: {
    label: "What a Build Actually Involves",
    service: "consulting",
    message:
      "I'd like the breakdown of what a build involves — scoping, build, integration, handover and running costs.",
  },
  checklist: {
    label: "Is Your Workflow Ready?",
    service: "consulting",
    message: "I'd like the pre-automation audit checklist.",
  },
};

/**
 * The real team — two people, real names, real profiles. The previous four
 * role-as-name cards ("Automation Lead", "Voice AI Engineer") implied
 * headcount that doesn't exist; two verifiable engineers with linked profiles
 * are worth more than four invented ones.
 */
export const TEAM_MEMBERS: TeamMember[] = [
  {
    name: "Khubaib Haider",
    role: "Founder · AI Integration Engineer",
    bio: "Leads AI system design — voice, messaging and document agents, automation architecture, and client-facing scoping and delivery on every project.",
    initials: "KH",
    links: {
      linkedin: "https://www.linkedin.com/in/khubaib-haider-a00347378",
      github: "https://github.com/khubaibcodes",
      instagram: "https://www.instagram.com/smartaisolutionsnz/",
    },
  },
  {
    name: "Hafiz Abdul Rehman",
    role: "Full Stack Web Developer · MERN / Next.js",
    bio: "Builds the sites themselves — from Figma to a live, AI-integrated product, using the same modern stack (Next.js, TypeScript) behind every project we ship.",
    initials: "AR",
    links: {
      linkedin: "https://www.linkedin.com/in/hafiz-abdul-rehman-2a321125a/",
      github: "https://github.com/hafizabdulrehman675",
      portfolio: "https://hafizabdulrehman.netlify.app/",
    },
  },
];

export const MISSION_VALUES: MissionValue[] = [
  {
    title: "Results Over Hype",
    description: "We build AI that saves measurable time — not demos that impress in a meeting and fail in production.",
  },
  {
    title: "Your Data, Your Control",
    description: "Private deployment by default. Your documents and workflows stay in your cloud or on-premise environment.",
  },
  {
    title: "Transparent Communication",
    description: "No jargon, no surprises. We explain what we're building, why, and how it works.",
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "How long does a project typically take?",
    answer:
      "Most projects run 2 to 8 weeks depending on complexity. A focused document agent can be live in 2 weeks. A full workflow automation across several systems might take 6–8 weeks including testing and integration.",
  },
  {
    question: "What does it cost?",
    answer:
      "Every engagement is scoped individually, because a single automation and a company-wide rollout are not the same job. After a free discovery call we send a fixed quote for the work, with no obligation. We'll also tell you honestly if what you need is smaller than you think.",
  },
  {
    question: "Do you work with small businesses or only enterprises?",
    answer:
      "Both. We take focused single-workflow projects for small teams and multi-system rollouts for larger organisations. We'll always tell you upfront what's realistic for your situation.",
  },
  {
    question: "Do I need someone technical on my side?",
    answer:
      "No. Our fully-managed option covers design, build, hosting, monitoring and ongoing changes — you tell us what needs adjusting and we handle it. If you do have a technical team, we'll document everything and hand it over cleanly instead.",
  },
  {
    question: "Is my data safe with your AI systems?",
    answer:
      "We build with data privacy as the default. Where it matters, we deploy entirely within your own cloud environment (AWS, Azure, GCP) or on-premise, so your data never leaves your control.",
  },
  {
    question: "Do you provide ongoing support after delivery?",
    answer:
      "Yes. We offer monthly retainer packages for maintenance, updates, and iterative improvements. Many clients start with a project and move to a retainer once they see results.",
  },
];

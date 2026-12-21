/** Single source of truth for agency contact & business info. */

import type { Stat } from "@/lib/types";
import { SITE_URL } from "@/lib/site-url";
import { SERVICES } from "./services";

export const AGENCY = {
  name: "Smart AI Solutions",
  shortName: "Smart AI",
  tagline: "AI voice agents that book appointments after hours",
  /**
   * Resolved from `NEXT_PUBLIC_SITE_URL` at build time — see lib/site-url.ts.
   * Never hardcode a domain here: this single value feeds canonicals, OG tags,
   * the sitemap and the JSON-LD graph, so a stale one breaks all of them at once.
   */
  domain: SITE_URL,
  email: "smrtaisolutions@gmail.com",
  /** Display format. */
  phone: "+64 22 086 4612",
  /** `tel:` href — E.164, no spaces. */
  phoneTel: "+64220864612",
  whatsapp: {
    /** wa.me requires digits only, country code first, no + and no spaces. */
    number: "64220864612",
    url: "https://wa.me/64220864612",
    label: "WhatsApp",
  },
  location: {
    city: "Palmerston North",
    region: "Manawatū-Whanganui",
    country: "New Zealand",
    full: "Palmerston North, New Zealand",
  },
  availability: "Available Worldwide",
  linkedin: {
    url: "https://www.linkedin.com/in/khubaib-haider-a00347378/",
    label: "LinkedIn",
  },
  instagram: {
    url: "https://www.instagram.com/smartaisolutionsnz/",
    label: "Instagram",
  },
  github: {
    url: "https://github.com/khubaibcodes",
    label: "GitHub",
  },
  responseTime: "within 24 hours",
  discoveryCall: "free 30-minute discovery call",
} as const;

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Talk to Sara", href: "/#talk-to-sara" },
  { label: "Services", href: "/services" },
  { label: "Pricing", href: "/pricing" },
  { label: "Contact", href: "/contact" },
] as const;

/** Homepage section ids observed by navbar scroll-spy. */
export const HOME_SCROLL_SECTIONS = ["home", "talk-to-sara", "contact"] as const;
export type HomeScrollSection = (typeof HOME_SCROLL_SECTIONS)[number];

const FOOTER_SERVICE_HREF: Record<string, string> = {
  voice: "/services/voice-ai-agents",
  whatsapp: "/services/whatsapp-ai-agents",
};

export const FOOTER_SERVICE_LINKS = SERVICES.map((service) => ({
  label: service.title,
  href: FOOTER_SERVICE_HREF[service.id] ?? `/services#${service.id}`,
}));

export const FOOTER_COMPANY_LINKS = [
  { label:"Call handling guides", href:"/resources" },
  { label: "Talk to Sara", href: "/#talk-to-sara" },
  { label: "Services", href: "/services" },
  { label: "AI Voice Agents", href: "/services/voice-ai-agents" },
  { label: "AI Voice Receptionist", href: "/services/ai-receptionist" },
  { label: "WhatsApp AI Agents", href: "/services/whatsapp-ai-agents" },
  { label: "Dental", href: "/industries/dental" },
  { label: "Home services", href: "/industries/home-services" },
  { label: "Salons & gyms", href: "/industries/salons-gyms" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Pricing", href: "/pricing" },
  { label: "FAQ", href: "/faq" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
] as const;

/**
 * Platform names only — never model version strings. Versions go stale within
 * months and a dated model name on an AI agency's site undermines everything
 * else on the page.
 */
export const TECH_STACK = [
  "Claude API",
  "OpenAI",
  "n8n",
  "Make",
  "SharePoint",
  "WhatsApp Business",
  "Twilio",
  "Deepgram",
  "ElevenLabs",
  "Pinecone",
  "LangChain",
  "AWS",
  "Supabase",
] as const;

export const HERO_STATS: Stat[] = [
  { value: 30, suffix: "+", label: "Projects Delivered" },
  { value: 5, suffix: "+", label: "International Clients" },
  { value: 80, suffix: "%", label: "Average Time Saved" },
];

export const ABOUT_STATS: Stat[] = [
  { value: 30, suffix: "+", label: "Projects" },
  { value: 5, suffix: "+", label: "Countries" },
  { value: 80, suffix: "%", label: "Avg. Time Saved" },
  { value: 24, suffix: "h", label: "Response Time" },
];

export const SERVICE_OPTIONS = [
  { value: "websites", label: "AI-Integrated Website" },
  { value: "rag", label: "RAG Agents" },
  { value: "voice", label: "Voice AI Agents" },
  { value: "sharepoint", label: "SharePoint Integration" },
  { value: "automation", label: "Workflow Automation" },
  { value: "custom", label: "Custom AI Agent" },
  { value: "consulting", label: "AI Consulting" },
  { value: "claude", label: "Claude AI Agents" },
  { value: "other", label: "Not Sure / Other" },
] as const;

/** All packages stay under $1,000 — clear starter → pro bands. */
export const BUDGET_OPTIONS = [
  { value: "under-250", label: "Starter — Under $250" },
  { value: "250-500", label: "Setup — $250 – $500" },
  { value: "500-750", label: "Growth — $500 – $750" },
  { value: "750-1000", label: "Pro — $750 – $1,000" },
  { value: "unsure", label: "Not sure yet" },
] as const;

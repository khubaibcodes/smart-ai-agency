/** Single source of truth for agency contact & business info. */

import type { Stat } from "@/lib/types";
import { SITE_URL } from "@/lib/site-url";
import { SERVICES } from "./services";

export const AGENCY = {
  name: "Smart AI Solutions",
  shortName: "Smart AI",
  tagline: "AI Solutions for Every Business",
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

/** Slim site: one story page + contact (+ legal). Extra routes redirect home. */
export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Solutions", href: "/#services" },
  { label: "Voice", href: "/#demo" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/contact" },
] as const;

/** Homepage section ids observed by navbar scroll-spy. */
export const HOME_SCROLL_SECTIONS = ["home", "demo", "services", "about", "contact"] as const;
export type HomeScrollSection = (typeof HOME_SCROLL_SECTIONS)[number];

export const FOOTER_SERVICE_LINKS = SERVICES.map((service) => ({
  label: service.title,
  href: `/#services`,
}));

export const FOOTER_COMPANY_LINKS = [
  { label: "Solutions", href: "/#services" },
  { label: "Voice Demo", href: "/#demo" },
  { label: "About", href: "/#about" },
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

export const BUDGET_OPTIONS = [
  { value: "under-1k", label: "Under $1,000" },
  { value: "500-5k", label: "$500 – $5,000" },
  { value: "5-15k", label: "$5,000 – $15,000" },
  { value: "15k-plus", label: "$15,000+" },
  { value: "unsure", label: "Not sure yet" },
] as const;

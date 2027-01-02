/** Single source of truth for agency contact & business info. */

import type { Stat } from "@/lib/types";
import { SITE_URL } from "@/lib/site-url";
import { PRIMARY_PHONE } from "./contact";

export const AGENCY = {
  name: "Smart AI Solutions",
  shortName: "Smart AI",
  tagline: "An AI receptionist for the calls you can’t answer",
  /**
   * Resolved from `NEXT_PUBLIC_SITE_URL` at build time — see lib/site-url.ts.
   * Never hardcode a domain here: this single value feeds canonicals, OG tags,
   * the sitemap and the JSON-LD graph, so a stale one breaks all of them at once.
   */
  domain: SITE_URL,
  email: "smrtaisolutions@gmail.com",
  /** Display format — from the shared team numbers in ./contact. */
  phone: PRIMARY_PHONE.international,
  /** `tel:` href — E.164, no spaces. */
  phoneTel: PRIMARY_PHONE.tel,
  /**
   * The existing WhatsApp line. It is a separate number from the team phones,
   * which have no verified WhatsApp support yet.
   */
  whatsapp: {
    /** wa.me requires digits only, country code first, no + and no spaces. */
    number: "64220864612",
    url: "https://wa.me/64220864612",
    label: "WhatsApp",
    display: "+64 22 086 4612",
    /** The +64 code can look like an office in New Zealand. There isn’t one. */
    note: "Our WhatsApp is a New Zealand number. We answer it from Pakistan.",
  },
  location: {
    country: "Pakistan",
    full: "Based in Pakistan. We work remotely with businesses overseas.",
  },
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
  responseTime: "within one working day",
  discoveryCall: "free 30-minute call",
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

/** Sara first. Everything else is separate work, so it goes to the contact form. */
export const FOOTER_SERVICE_LINKS = [
  { label: "AI receptionist", href: "/services/ai-receptionist" },
  { label: "Sara for plumbers", href: "/ai-receptionist-for-plumbers" },
  { label: "Sara for tradies", href: "/industries/home-services" },
  { label: "AI voice agent", href: "/services/voice-ai-agents" },
  { label: "WhatsApp assistant", href: "/services/whatsapp-ai-agents" },
  { label: "Websites and automations", href: "/contact#enquiry" },
] as const;

export const FOOTER_COMPANY_LINKS = [
  { label:"Call handling guides", href:"/resources" },
  { label: "Talk to Sara", href: "/#talk-to-sara" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Pricing", href: "/pricing" },
  { label: "AI receptionist NZ", href: "/ai-receptionist-nz" },
  { label: "AI receptionist cost", href: "/ai-receptionist-cost" },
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
  { value: "sara", label: "Sara, the AI receptionist" },
  { value: "websites", label: "A website" },
  { value: "automation", label: "An automation" },
  { value: "other", label: "Something else / not sure" },
] as const;

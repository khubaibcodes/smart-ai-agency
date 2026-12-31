import type { Metadata } from "next";
import { AGENCY } from "./constants/agency";
import { ASSETS } from "./assets";
import { absoluteUrl } from "./site-url";

const siteName = AGENCY.name;

/** The brand's primary search line. Also the homepage `<title>`. */
export const DEFAULT_TITLE =
  "AI Receptionist & AI Voice Agent | Smart AI Solutions";

const defaultDescription =
  "Smart AI Solutions builds an AI receptionist and AI voice agent that answers calls, books appointments, and texts confirmation — for small businesses worldwide.";

/**
 * The share card, referenced explicitly.
 *
 * It has to be explicit. Metadata objects across segments are merged
 * *shallowly* and duplicate keys are replaced wholesale — so the moment a page
 * returns its own `openGraph` object, it discards whatever the file convention
 * injected. Spreading this into every page keeps the card attached, which is
 * the pattern Next's own docs recommend.
 *
 * `metadataBase` turns the relative path into an absolute URL.
 */
const OG_IMAGE = {
  url: ASSETS.shareCard,
  width: 1200,
  height: 630,
  alt: `${siteName}: Keep working. Sara answers the phone.`,
} as const;

export const rootMetadata: Metadata = {
  metadataBase: new URL(AGENCY.domain),
  title: {
    default: DEFAULT_TITLE,
    // Pages that want the brand appended pass a bare string; pages whose title
    // already carries the brand use `createPageMetadata`, which sets an
    // absolute title so the name is never printed twice.
    template: `%s | ${siteName}`,
  },
  description: defaultDescription,
  keywords: [
    "AI voice agent",
    "AI voice agents",
    "AI voice receptionist",
    "AI receptionist",
    "AI answering service",
    "AI appointment booking",
    "AI that books appointments",
    "after hours AI receptionist",
    "AI that answers the phone after hours",
    "AI phone agent",
    "24/7 AI receptionist",
    "AI virtual receptionist",
    "AI agents for business",
    "Custom AI agents",
    "WhatsApp AI agent",
    "AI automation for small business",
    "AI receptionist for dental",
    "AI receptionist for HVAC",
    "AI receptionist for plumbing",
    "AI receptionist for salon",
    "AI receptionist for gym",
    "AI voice agent for home services",
    "AI booking agent for clinics",
    "Sara AI voice agent",
    "Smart AI Solutions",
  ],
  authors: [{ name: siteName }],
  creator: siteName,
  robots: { index: true, follow: true },
  icons: {
    icon: [
      { url: ASSETS.faviconIco, sizes: "32x32" },
      { url: ASSETS.favicon, type: "image/svg+xml" },
    ],
    apple: [{ url: ASSETS.appleIcon, sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: AGENCY.domain,
    siteName,
    title: DEFAULT_TITLE,
    description: defaultDescription,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: defaultDescription,
    images: [OG_IMAGE.url],
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
};

/**
 * Builds the full `<title>`, appending the brand only when the page's own
 * title doesn't already carry it.
 *
 * The site previously handed Next a bare string and let the root template add
 * `| Smart AI Solutions`, which printed the brand twice on any page that named
 * itself — the homepage rendered "Smart AI Solutions | Intelligent AI
 * Automation | Smart AI Solutions". Composing here and emitting an absolute
 * title makes that impossible in either direction.
 */
function composeTitle(title: string): string {
  if (title.includes(siteName)) return title;
  const full = `${title} | ${siteName}`;
  // Google cuts titles at about 60 characters and shows the site name itself.
  return full.length <= 60 ? full : title;
}

/** Shortens text to a whole word, for use as a search description. */
export function summarize(text: string, max = 155): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, clean.lastIndexOf(" ", max - 1)).replace(/[,;:.]$/, "") + "…";
}

export function createPageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const url = absoluteUrl(path);
  const fullTitle = composeTitle(title);
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName,
      title: fullTitle,
      description,
      url,
      images: [OG_IMAGE],
    },
    twitter: {
      // `card` must be repeated: this object replaces the root's twitter
      // object rather than merging into it, so omitting it silently
      // downgrades every page to a small "summary" card.
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [OG_IMAGE.url],
    },
  };
}

export const SITEMAP_ROUTES = [
  { path: "/", priority: 1, changeFrequency: "weekly" as const },
  { path: "/services", priority: 0.9, changeFrequency: "monthly" as const },
  { path: "/services/voice-ai-agents", priority: 0.95, changeFrequency: "monthly" as const },
  { path: "/services/ai-receptionist", priority: 0.95, changeFrequency: "monthly" as const },
  { path: "/services/whatsapp-ai-agents", priority: 0.9, changeFrequency: "monthly" as const },
  { path: "/industries/dental", priority: 0.85, changeFrequency: "monthly" as const },
  { path: "/industries/home-services", priority: 0.85, changeFrequency: "monthly" as const },
  { path: "/industries/salons-gyms", priority: 0.85, changeFrequency: "monthly" as const },
  { path: "/how-it-works", priority: 0.9, changeFrequency: "monthly" as const },
  { path: "/pricing", priority: 0.9, changeFrequency: "monthly" as const },
  { path: "/ai-receptionist-nz", priority: 0.95, changeFrequency: "monthly" as const, updated: "2026-12-31" },
  { path: "/ai-receptionist-cost", priority: 0.95, changeFrequency: "monthly" as const, updated: "2026-12-31" },
  { path: "/faq", priority: 0.9, changeFrequency: "monthly" as const },
  { path: "/about", priority: 0.8, changeFrequency: "monthly" as const },
  { path: "/contact", priority: 0.9, changeFrequency: "weekly" as const },
  { path: "/privacy", priority: 0.4, changeFrequency: "yearly" as const },
  { path: "/terms", priority: 0.4, changeFrequency: "yearly" as const },
];


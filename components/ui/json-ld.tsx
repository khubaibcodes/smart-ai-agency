import { ASSETS } from "@/lib/assets";
import {
  AGENCY,
  PROMO_TRANSCRIPT_TEXT,
  PROMO_VIDEO,
  SARA_CURRENCY,
  SARA_PLANS,
  SARA_SCOPE,
  TEAM_MEMBERS,
} from "@/lib/constants";
import { absoluteUrl } from "@/lib/site-url";
import type { FaqItem } from "@/lib/types";

/**
 * Structured data for the site.
 *
 * Everything is emitted as one linked graph rather than a pile of loose
 * objects: `@id`s let Organization, Sara and each Service reference one another, which is what lets a search or answer engine treat them as
 * facts about a single business instead of three unrelated blobs.
 *
 * The agency sells GEO/AEO work, so the markup here is also a sample of it.
 * Every claim below is one the site itself can stand behind — no invented
 * ratings, no review counts, no fabricated opening hours.
 */

const ORG_ID = `${AGENCY.domain}/#organization`;
const SITE_ID = `${AGENCY.domain}/#website`;

/** Where the customers are. The team itself is in Pakistan. */
const AREA_SERVED = ["New Zealand", "Australia", "United States", "United Kingdom"].map(
  (name) => ({ "@type": "Country", name }),
);

function JsonLd({ schema }: { schema: object }) {
  return (
    <script
      type="application/ld+json"
      // Slashes are escaped so a "</script>" inside any string can't close
      // the tag early. JSON.stringify alone does not protect against that.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
      }}
    />
  );
}

const FOUNDER = TEAM_MEMBERS[0];

const SAME_AS = [AGENCY.linkedin.url, AGENCY.instagram.url, AGENCY.github.url];

export function OrganizationSchema() {
  return (
    <JsonLd
      schema={{
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": ORG_ID,
        name: AGENCY.name,
        url: AGENCY.domain,
        logo: {
          "@type": "ImageObject",
          url: absoluteUrl("/favicon.svg"),
        },
        image: absoluteUrl(ASSETS.shareCard),
        description:
          "Smart AI Solutions is a small team in Pakistan that sets up Sara, an AI receptionist for small businesses that miss calls while they work.",
        alternateName: "Smart AI",
        address: { "@type": "PostalAddress", addressCountry: "PK" },
        sameAs: SAME_AS,
        founder: {
          "@type": "Person",
          "@id": `${AGENCY.domain}/about#founder`,
          name: FOUNDER.name,
          jobTitle: "Founder",
          url: absoluteUrl("/about"),
          sameAs: [AGENCY.linkedin.url, AGENCY.github.url],
        },
        knowsAbout: [
          "AI receptionists",
          "AI voice agents",
          "AI phone answering",
          "Workflow automation",
        ],
        email: AGENCY.email,
        telephone: AGENCY.phoneTel,
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "Sales",
          email: AGENCY.email,
          telephone: AGENCY.phoneTel,
          areaServed: ["NZ", "AU", "US", "GB"],
          availableLanguage: ["en"],
        },
      }}
    />
  );
}

export function WebSiteSchema() {
  return (
    <JsonLd
      schema={{
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": SITE_ID,
        name: AGENCY.name,
        url: AGENCY.domain,
        publisher: { "@id": ORG_ID },
        inLanguage: "en",
      }}
    />
  );
}

/** A single Service node, for a page dedicated to one offering. */
export function ServiceSchema({
  id,
  name,
  description,
  path,
}: {
  id: string;
  name: string;
  description: string;
  path: string;
}) {
  return (
    <JsonLd
      schema={{
        "@context": "https://schema.org",
        "@type": "Service",
        "@id": `${absoluteUrl(path)}#${id}`,
        name,
        description,
        url: absoluteUrl(path),
        provider: { "@id": ORG_ID },
        areaServed: AREA_SERVED,
      }}
    />
  );
}

/**
 * BreadcrumbList. Home is always the first crumb, so callers pass only the
 * trail below it.
 */
export function BreadcrumbSchema({
  trail,
}: {
  trail: { name: string; path: string }[];
}) {
  const items = [{ name: "Home", path: "/" }, ...trail];

  return (
    <JsonLd
      schema={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: item.name,
          item: absoluteUrl(item.path),
        })),
      }}
    />
  );
}

export function FaqSchema({ items }: { items: FaqItem[] }) {
  return (
    <JsonLd
      schema={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: items.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      }}
    />
  );
}

/** Sara — SoftwareApplication for AEO / product entity clarity. */
export function SoftwareApplicationSchema() {
  return (
    <JsonLd
      schema={{
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        "@id": `${AGENCY.domain}/#sara`,
        name: "Sara",
        alternateName: "Sara AI voice agent",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        description:
          "Sara is an AI receptionist from Smart AI Solutions. She answers the calls a business can’t take, asks the owner’s questions and sends a note.",
        url: absoluteUrl("/#talk-to-sara"),
        provider: { "@id": ORG_ID },
        offers: SARA_PLANS.map((plan) => ({
          "@type": "Offer",
          name: plan.name,
          url: absoluteUrl("/pricing"),
          description: plan.who,
          priceSpecification: [
            {
              "@type": "UnitPriceSpecification",
              name: "Setup, once",
              price: plan.setupNow,
              priceCurrency: SARA_CURRENCY,
            },
            {
              "@type": "UnitPriceSpecification",
              name: "Monthly, after the first 30 days",
              price: plan.monthlyNow,
              priceCurrency: SARA_CURRENCY,
              unitCode: "MON",
            },
          ],
        })),
        featureList: SARA_SCOPE.now,
      }}
    />
  );
}

/** A guide or article written by the company. Dates only where we know them. */
export function ArticleSchema({
  title,
  description,
  path,
  published,
  updated,
}: {
  title: string;
  description: string;
  path: string;
  published?: string;
  updated?: string;
}) {
  return (
    <JsonLd
      schema={{
        "@context": "https://schema.org",
        "@type": "Article",
        headline: title,
        description,
        url: absoluteUrl(path),
        mainEntityOfPage: absoluteUrl(path),
        image: absoluteUrl(ASSETS.shareCard),
        datePublished: published,
        dateModified: updated ?? published,
        author: { "@id": ORG_ID },
        publisher: { "@id": ORG_ID },
        inLanguage: "en",
      }}
    />
  );
}

/**
 * The film on the home page.
 *
 * `transcript` carries the spoken script, which is the part an answer engine
 * can actually read — the captions in the film itself are pixels. `contentUrl`
 * points at the MP4 rather than the smaller WebM file because every crawler can
 * decode H.264.
 */
export function VideoSchema() {
  return (
    <JsonLd
      schema={{
        "@context": "https://schema.org",
        "@type": "VideoObject",
        "@id": `${AGENCY.domain}/#promo-video`,
        name: PROMO_VIDEO.title,
        description: PROMO_VIDEO.summary,
        thumbnailUrl: absoluteUrl(PROMO_VIDEO.poster),
        uploadDate: PROMO_VIDEO.uploadDate,
        duration: PROMO_VIDEO.durationIso,
        contentUrl: absoluteUrl(PROMO_VIDEO.sources[1].src),
        embedUrl: `${AGENCY.domain}/#film`,
        transcript: PROMO_TRANSCRIPT_TEXT,
        publisher: { "@id": ORG_ID },
        isFamilyFriendly: true,
        inLanguage: "en",
      }}
    />
  );
}

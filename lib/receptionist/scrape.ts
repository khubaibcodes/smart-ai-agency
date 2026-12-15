import type { BusinessProfile } from "./types";

function decodeHtml(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripTags(html: string): string {
  return decodeHtml(html.replace(/<[^>]+>/g, " "));
}

function metaContent(html: string, names: string[]): string {
  for (const name of names) {
    const re = new RegExp(
      `<meta[^>]+(?:name|property)=["']${name}["'][^>]+content=["']([^"']+)["']`,
      "i",
    );
    const alt = new RegExp(
      `<meta[^>]+content=["']([^"']+)["'][^>]+(?:name|property)=["']${name}["']`,
      "i",
    );
    const match = html.match(re) || html.match(alt);
    if (match?.[1]) return decodeHtml(match[1]);
  }
  return "";
}

function collectMatches(html: string, re: RegExp, limit = 8): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  let match: RegExpExecArray | null;
  const flags = re.flags.includes("g") ? re.flags : `${re.flags}g`;
  const global = new RegExp(re.source, flags);
  while ((match = global.exec(html)) && out.length < limit) {
    const value = stripTags(match[1] || match[0]).slice(0, 120);
    const key = value.toLowerCase();
    if (value.length < 3 || seen.has(key)) continue;
    seen.add(key);
    out.push(value);
  }
  return out;
}

function hostnameLabel(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    const base = host.split(".")[0] || host;
    return base
      .split(/[-_]/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");
  } catch {
    return "Your Business";
  }
}

/** Lightweight HTML scrape — no paid APIs, no heavy parsers. */
export async function scrapeBusinessSite(rawUrl: string): Promise<BusinessProfile> {
  const url = normalizeUrl(rawUrl);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);

  let html = "";
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "SmartAISolutionsBot/1.0 (+https://smartaisolutions.com; demo receptionist builder)",
        Accept: "text/html,application/xhtml+xml",
      },
      redirect: "follow",
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error(`Couldn’t fetch that site (${res.status}).`);
    }
    html = await res.text();
  } finally {
    clearTimeout(timer);
  }

  // Drop scripts/styles noise before scanning.
  const cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");

  const title = stripTags((cleaned.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "").split("|")[0] || "");
  const ogSite = metaContent(cleaned, ["og:site_name"]);
  const ogTitle = metaContent(cleaned, ["og:title"]);
  const description =
    metaContent(cleaned, ["description", "og:description"]) ||
    stripTags(cleaned.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || "").slice(0, 220);

  const name =
    ogSite ||
    title ||
    ogTitle ||
    hostnameLabel(url);

  const headings = [
    ...collectMatches(cleaned, /<h1[^>]*>([\s\S]*?)<\/h1>/i, 2),
    ...collectMatches(cleaned, /<h2[^>]*>([\s\S]*?)<\/h2>/i, 6),
    ...collectMatches(cleaned, /<h3[^>]*>([\s\S]*?)<\/h3>/i, 6),
  ];

  const serviceHints = headings.filter((h) =>
    /service|repair|clean|book|appoint|treatment|cut|tour|plumb|hvac|dental|physi|gym|membership|install/i.test(
      h,
    ),
  );

  const hours = collectMatches(
    cleaned,
    /((?:mon|tue|wed|thu|fri|sat|sun)[a-z]*[\s.,:-]+(?:\d{1,2}(?::\d{2})?\s*(?:am|pm)?(?:\s*[-–to]+\s*\d{1,2}(?::\d{2})?\s*(?:am|pm)?)?))/i,
    6,
  );

  const hoursFallback = collectMatches(
    cleaned,
    /((?:open|hours?|we(?:'re| are) open)[^.<]{0,80}\d{1,2}\s*(?:am|pm))/i,
    4,
  );

  const phoneMatch = cleaned.match(
    /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)\d{3,4}[\s.-]?\d{3,4}/,
  );

  const location =
    metaContent(cleaned, ["geo.placename", "og:locale"]) ||
    collectMatches(cleaned, /([A-Z][a-z]+(?:\s[A-Z][a-z]+)?,\s*(?:NZ|New Zealand|Australia|AU))/i, 1)[0] ||
    "";

  const services =
    serviceHints.length > 0
      ? serviceHints.slice(0, 6)
      : headings.slice(0, 5).length > 0
        ? headings.slice(0, 5)
        : ["General enquiries", "Bookings", "Customer support"];

  return {
    url,
    name: name.slice(0, 80) || hostnameLabel(url),
    description: description.slice(0, 280) || `${name} — local service business.`,
    services,
    hours: (hours.length ? hours : hoursFallback).slice(0, 5),
    phone: phoneMatch?.[0]?.replace(/\s+/g, " ").trim() || "",
    location,
  };
}

export function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) throw new Error("Paste a website URL to continue.");
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(withProtocol);
  } catch {
    throw new Error("That doesn’t look like a valid URL.");
  }
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("Only http(s) websites are supported.");
  }
  return parsed.toString();
}

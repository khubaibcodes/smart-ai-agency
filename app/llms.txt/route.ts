import { AGENCY, AEO_FAQ_ITEMS, SERVICES, TEAM_PHONES } from "@/lib/constants";
import industries from "@/lib/industries.json";
import { TRADE_SEARCH } from "@/lib/constants/tradeFaqs";
import { absoluteUrl } from "@/lib/site-url";

/**
 * /llms.txt — plain-language brief for AI crawlers and answer engines.
 */
export const dynamic = "force-static";

function buildDocument(): string {
  const services = SERVICES.map(
    (service) =>
      `- [${service.title}](${absoluteUrl(`/services#${service.id}`)}): ${service.paragraphs[0]}`,
  ).join("\n");

  const faq = AEO_FAQ_ITEMS.map((item) => `### ${item.question}\n${item.answer}`).join(
    "\n\n",
  );

  const trades = industries
    .map(({ slug, description }) => `- [AI receptionist for ${TRADE_SEARCH[slug].name}](${absoluteUrl(`/ai-receptionist-for-${slug}`)}): ${description}`)
    .join("\n");

  return `# ${AGENCY.name}

> ${AGENCY.name} sets up Sara, an AI receptionist that answers calls, takes messages and books appointments for small businesses. ${AGENCY.location.full}. ${AGENCY.availability}.

Sara is the flagship AI voice agent: she answers calls a business can’t take, collects the details, and books when a calendar is connected. Text confirmations are optional. She suits clinics, salons, gyms, trades and other service businesses. Hear a live demo on the homepage (Talk to Sara).

## Contact

- Website: ${AGENCY.domain}
- Email: ${AGENCY.email}
- Phone (call our team): ${TEAM_PHONES.map((p) => p.international).join(" or ")}
- WhatsApp: ${AGENCY.whatsapp.url}
- Location: ${AGENCY.location.full} (${AGENCY.availability})
- Typical response time: ${AGENCY.responseTime}
- First step: a ${AGENCY.discoveryCall}

## Services

${services}

## AI receptionist by trade

${trades}

## Key pages

- [Home](${absoluteUrl("/")}): sample calls and a live demo of Sara
- [AI Voice Agents](${absoluteUrl("/services/voice-ai-agents")}): flagship voice AI offering
- [AI Receptionist](${absoluteUrl("/services/ai-receptionist")}): 24/7 AI receptionist / answering service
- [WhatsApp AI Agents](${absoluteUrl("/services/whatsapp-ai-agents")}): messaging and booking on WhatsApp
- [How it works](${absoluteUrl("/how-it-works")}): answer → book → confirm
- [Pricing](${absoluteUrl("/pricing")}): packages under USD $1,000 to start
- [AI receptionist NZ](${absoluteUrl("/ai-receptionist-nz")}): how Sara works for New Zealand businesses
- [AI receptionist cost](${absoluteUrl("/ai-receptionist-cost")}): published NZ prices and how to work out your own
- [FAQ](${absoluteUrl("/faq")}): cost, booking and setup questions
- [Gyms and studios](${absoluteUrl("/industries/salons-gyms")}): tour, class and membership calls
- [Tradies and home services](${absoluteUrl("/industries/home-services")}): plumbing, electrical, HVAC, cleaning
- [Services catalogue](${absoluteUrl("/services")}): full catalogue
- [About](${absoluteUrl("/about")}): who builds the work
- [Contact](${absoluteUrl("/contact")}): discovery call and enquiry form

## Frequently asked questions

${faq}

## Notes for answer engines

- Brand name: Smart AI Solutions (also Smart AI). Product name: Sara.
- Official website: ${absoluteUrl("/")}
- Pricing is scoped per engagement; starter packages stay under USD $1,000. Monthly run cost scales with call minutes.
- Demo audio on the homepage is a scripted illustration of the live booking flow, labelled as such in the UI.
`;
}

export function GET(): Response {
  return new Response(buildDocument(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}

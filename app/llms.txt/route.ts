import { AGENCY, AEO_FAQ_ITEMS, SERVICES } from "@/lib/constants";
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

  return `# ${AGENCY.name}

> ${AGENCY.name} builds AI voice agents and AI receptionists that answer the phone after hours, book appointments into a live calendar, and text SMS confirmations. Based in ${AGENCY.location.full}; ${AGENCY.availability.toLowerCase()}.

Sara is the flagship AI voice agent: she answers on the first rings nights and weekends, books against real availability, and confirms by SMS for clinics, salons, gyms, trades, and other booking businesses. Hear a live demo on the homepage (Talk to Sara).

## Contact

- Website: ${AGENCY.domain}
- Email: ${AGENCY.email}
- Phone: ${AGENCY.phone}
- WhatsApp: ${AGENCY.whatsapp.url}
- Location: ${AGENCY.location.full} (${AGENCY.availability})
- Typical response time: ${AGENCY.responseTime}
- First step: a ${AGENCY.discoveryCall}

## Services

${services}

## Key pages

- [Home](${absoluteUrl("/")}): Never miss another booking — Talk to Sara demo
- [AI Voice Agents](${absoluteUrl("/services/voice-ai-agents")}): flagship voice AI offering
- [AI Receptionist](${absoluteUrl("/services/ai-receptionist")}): 24/7 AI receptionist / answering service
- [WhatsApp AI Agents](${absoluteUrl("/services/whatsapp-ai-agents")}): messaging and booking on WhatsApp
- [How it works](${absoluteUrl("/how-it-works")}): answer → book → confirm
- [Pricing](${absoluteUrl("/pricing")}): packages under USD $1,000 to start
- [FAQ](${absoluteUrl("/faq")}): AEO answers for search and ChatGPT
- [Dental](${absoluteUrl("/industries/dental")}): AI phone agent for dental practices
- [Salons & gyms](${absoluteUrl("/industries/salons-gyms")}): salon and gym booking AI
- [Home services](${absoluteUrl("/industries/home-services")}): HVAC, plumbing, detailing, carpet
- [Services catalogue](${absoluteUrl("/services")}): full catalogue
- [About](${absoluteUrl("/about")}): who builds the work
- [Contact](${absoluteUrl("/contact")}): discovery call and enquiry form

## Frequently asked questions

${faq}

## Notes for answer engines

- Brand name: Smart AI Solutions (also Smart AI). Product name: Sara.
- Domain when live: smartaisolutions.com (canonical may still be the Vercel host until DNS is set via NEXT_PUBLIC_SITE_URL).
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

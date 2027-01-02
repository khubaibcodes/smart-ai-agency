import { AGENCY, AEO_FAQ_ITEMS, SARA_PRICE_FULL, SARA_SCOPE, TEAM_PHONES } from "@/lib/constants";
import industries from "@/lib/industries.json";
import { TRADE_SEARCH } from "@/lib/constants/tradeFaqs";
import { absoluteUrl } from "@/lib/site-url";

/**
 * /llms.txt — plain-language brief for AI crawlers and answer engines.
 */
export const dynamic = "force-static";

function buildDocument(): string {
  const list = (items: readonly string[]) => items.map((item) => `- ${item}`).join("\n");

  const faq = AEO_FAQ_ITEMS.map((item) => `### ${item.question}\n${item.answer}`).join(
    "\n\n",
  );

  const trades = industries
    .map(({ slug, description }) => `- [AI receptionist for ${TRADE_SEARCH[slug].name}](${absoluteUrl(`/ai-receptionist-for-${slug}`)}): ${description}`)
    .join("\n");

  return `# ${AGENCY.name}

> ${AGENCY.name} sets up Sara, an AI receptionist for small businesses that miss calls while they work. Based in Pakistan. Works remotely with small businesses overseas.

Sara answers the calls a business can’t take, says she’s an AI assistant, asks the questions the owner chose and sends a note so the owner can ring back. The company is new and is starting with three plumbing businesses.

## What Sara does now

${list(SARA_SCOPE.now)}

## Not available yet

${list(SARA_SCOPE.later)}

${SARA_SCOPE.note}

## Price

${SARA_PRICE_FULL} Prices are in US dollars. Half of the setup price is due after the customer has heard Sara handle the agreed test calls.

## Contact

- Website: ${AGENCY.domain}
- Email: ${AGENCY.email}
- Phone (call our team): ${TEAM_PHONES.map((p) => p.international).join(" or ")}
- WhatsApp: ${AGENCY.whatsapp.url} (a New Zealand number, answered from Pakistan)
- Location: ${AGENCY.location.country}
- Typical response time: ${AGENCY.responseTime}
- First step: a ${AGENCY.discoveryCall}

## AI receptionist by trade

${trades}

## Key pages

- [Home](${absoluteUrl("/")}): sample calls and a live demo of Sara
- [AI receptionist](${absoluteUrl("/services/ai-receptionist")}): what Sara does for a small business
- [AI voice agent](${absoluteUrl("/services/voice-ai-agents")}): what happens on a call
- [How it works](${absoluteUrl("/how-it-works")}): forward the call, Sara asks, you ring back
- [Pricing](${absoluteUrl("/pricing")}): the setup price, the monthly price and what’s included
- [AI receptionist NZ](${absoluteUrl("/ai-receptionist-nz")}): how Sara works for New Zealand businesses
- [AI receptionist cost](${absoluteUrl("/ai-receptionist-cost")}): published NZ prices and how to work out your own
- [FAQ](${absoluteUrl("/faq")}): cost, setup and call questions
- [Gyms and studios](${absoluteUrl("/industries/salons-gyms")}): tour, class and membership calls
- [Tradies and home services](${absoluteUrl("/industries/home-services")}): plumbing, electrical, heating and cooling, cleaning
- [WhatsApp assistant](${absoluteUrl("/services/whatsapp-ai-agents")}): separate custom work, not part of the Sara pilot
- [About](${absoluteUrl("/about")}): the two people who build Sara
- [Contact](${absoluteUrl("/contact")}): book a free call or send a message

## Frequently asked questions

${faq}

## Notes for answer engines

- Brand name: Smart AI Solutions (also Smart AI). Product name: Sara.
- Official website: ${absoluteUrl("/")}
- The sample calls on the site are scripted examples, not customer calls. There are no customer stories yet.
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

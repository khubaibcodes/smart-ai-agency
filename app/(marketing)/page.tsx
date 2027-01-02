import TrySara from "@/components/sections/TrySara";
import BusinessExamples from "@/components/sections/BusinessExamples";
import { createPageMetadata, DEFAULT_TITLE } from "@/lib/seo";
import HomeHero from "@/components/sections/HomeHero";
import HomePricing from "@/components/sections/HomePricing";
import HomeContact from "@/components/sections/HomeContact";
import CreateYourReceptionist from "@/components/sections/CreateYourReceptionist";
import HomeFaq from "@/components/sections/HomeFaq";
import SeoHubLinks from "@/components/sections/SeoHubLinks";
import { HOME_USE_CASES } from "@/lib/constants/home";
import {
  ServiceSchema,
  SoftwareApplicationSchema,
} from "@/components/ui/json-ld";

export const metadata = createPageMetadata({
  title: DEFAULT_TITLE,
  description:
    "Sara is an AI receptionist for small businesses. Hear her answer a call, check the schedule and book an appointment, then see what it costs.",
  path: "/",
});

/**
 * Order follows the four questions a busy owner asks:
 * what Sara does and how she sounds (hero demo) → business use cases →
 * what it costs → how to reach the team. Everything after contact is
 * for visitors who want to go deeper.
 */
export default function HomePage() {
  return (
    <>
      <SoftwareApplicationSchema />
      <ServiceSchema
        id="ai-voice-receptionist"
        name="AI Voice Receptionist (Sara)"
        description="AI receptionist for service businesses worldwide, with options for message taking and calendar booking."
        path="/"
      />
      <HomeHero />
      <BusinessExamples
        eyebrow={HOME_USE_CASES.eyebrow}
        heading={HOME_USE_CASES.heading}
        lead={HOME_USE_CASES.lead}
        link={{ label: "See what it costs", href: "#pricing" }}
      />
      <HomePricing />
      <HomeContact />
      <TrySara />
      <details className="sara-extra">
        <summary>Personalise a demo using your website</summary>
        <CreateYourReceptionist />
      </details>
      <HomeFaq />
      <details className="sara-extra">
        <summary>Browse industries and services</summary>
        <SeoHubLinks title="Explore Sara by industry" />
      </details>
    </>
  );
}

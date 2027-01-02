import TrySara from "@/components/sections/TrySara";
import BusinessExamples from "@/components/sections/BusinessExamples";
import { createPageMetadata, DEFAULT_TITLE } from "@/lib/seo";
import HomeHero from "@/components/sections/HomeHero";
import HomePricing from "@/components/sections/HomePricing";
import HearCall from "@/components/sections/HearCall";
import CTASection from "@/components/sections/CTASection";
import PilotScope from "@/components/sections/PilotScope";
import FounderNote from "@/components/sections/FounderNote";
import CreateYourReceptionist from "@/components/sections/CreateYourReceptionist";
import HomeFaq from "@/components/sections/HomeFaq";
import SeoHubLinks from "@/components/sections/SeoHubLinks";
import { HOME_USE_CASES } from "@/lib/constants/home";
import {
  ServiceSchema,
  SoftwareApplicationSchema,
  VideoSchema,
} from "@/components/ui/json-ld";

export const metadata = createPageMetadata({
  title: DEFAULT_TITLE,
  description:
    "Sara is an AI receptionist for small businesses. She picks up when you’re busy, asks what the caller needs and sends you a note. Hear a sample call.",
  path: "/",
});

/**
 * Order follows what a busy owner asks: what is this (the film) → how does she
 * sound, and what do I get (the call and its note) → what can she do, and not
 * do → would it suit my trade → what does it cost → who are you, and how do I
 * reach you. Everything after contact is for visitors who want to go deeper.
 */
export default function HomePage() {
  return (
    <>
      <SoftwareApplicationSchema />
      <VideoSchema />
      <ServiceSchema
        id="ai-voice-receptionist"
        name="AI Voice Receptionist (Sara)"
        description="An AI receptionist for small service businesses. She answers forwarded calls, asks the owner’s questions and sends a note."
        path="/"
      />
      <HomeHero />
      <HearCall />
      <PilotScope />
      <BusinessExamples heading={HOME_USE_CASES.heading} lead={HOME_USE_CASES.lead} />
      <HomePricing />
      <FounderNote />
      <CTASection />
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

import TrySara from "@/components/sections/TrySara";
import BusinessExamples from "@/components/sections/BusinessExamples";
import { createPageMetadata, DEFAULT_TITLE } from "@/lib/seo";
import HomeShortHero from "@/components/sections/HomeShortHero";
import CreateYourReceptionist from "@/components/sections/CreateYourReceptionist";
import HomeFaq from "@/components/sections/HomeFaq";
import HomeClose from "@/components/sections/HomeClose";
import PilotScope from "@/components/sections/PilotScope";
import FounderNote from "@/components/sections/FounderNote";
import SeoHubLinks from "@/components/sections/SeoHubLinks";
import {
  ServiceSchema,
  SoftwareApplicationSchema,
} from "@/components/ui/json-ld";

export const metadata = createPageMetadata({
  title: DEFAULT_TITLE,
  description:
    "Sara is an AI receptionist for small businesses. She picks up when you’re busy, asks what the caller needs and sends you a note. Hear a sample call.",
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <SoftwareApplicationSchema />
      <ServiceSchema
        id="ai-voice-receptionist"
        name="AI Voice Receptionist (Sara)"
        description="An AI receptionist for small service businesses. She answers forwarded calls, asks the owner’s questions and sends a note."
        path="/"
      />
      <HomeShortHero />
      <PilotScope />
      <TrySara />
      <details className="sara-extra">
        <summary>Personalise a demo using your website</summary>
        <CreateYourReceptionist />
      </details>
      <BusinessExamples />
      <FounderNote />
      <HomeFaq />
      <details className="sara-extra">
        <summary>Browse industries and services</summary>
        <SeoHubLinks title="Explore Sara by industry" />
      </details>
      <HomeClose />
    </>
  );
}

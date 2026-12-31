import TrySara from "@/components/sections/TrySara";
import BusinessExamples from "@/components/sections/BusinessExamples";
import { createPageMetadata, DEFAULT_TITLE } from "@/lib/seo";
import HomeShortHero from "@/components/sections/HomeShortHero";
import CreateYourReceptionist from "@/components/sections/CreateYourReceptionist";
import HomeFaq from "@/components/sections/HomeFaq";
import HomeClose from "@/components/sections/HomeClose";
import SeoHubLinks from "@/components/sections/SeoHubLinks";
import {
  ServiceSchema,
  SoftwareApplicationSchema,
} from "@/components/ui/json-ld";

export const metadata = createPageMetadata({
  title: DEFAULT_TITLE,
  description:
    "Sara is an AI receptionist for small businesses. She answers calls while you work, takes messages and can book into your calendar. Hear a sample call.",
  path: "/",
});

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
      <HomeShortHero />

      <TrySara />
      <details className="sara-extra">
        <summary>Personalise a demo using your website</summary>
        <CreateYourReceptionist />
      </details>
      <BusinessExamples />
      <HomeFaq />
      <details className="sara-extra">
        <summary>Browse industries and services</summary>
        <SeoHubLinks title="Explore Sara by industry" />
      </details>
      <HomeClose />
    </>
  );
}

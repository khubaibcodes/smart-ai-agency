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
    "Smart AI Solutions builds an AI receptionist and AI voice agent that answers calls, books appointments, and texts confirmation — for small businesses worldwide.",
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <SoftwareApplicationSchema />
      <ServiceSchema
        id="ai-voice-receptionist"
        name="AI Voice Receptionist (Sara)"
        description="AI voice receptionist that answers after hours, books appointments live into your calendar, and sends SMS confirmations for clinics, salons, gyms, and trades."
        path="/"
      />
      <HomeShortHero />

      <TrySara />
      <CreateYourReceptionist />
      <BusinessExamples />
      <HomeFaq />
      <HomeClose />
      <SeoHubLinks title="AI receptionist for your business" />
    </>
  );
}

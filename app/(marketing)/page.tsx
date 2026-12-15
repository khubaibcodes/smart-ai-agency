import { createPageMetadata, DEFAULT_TITLE } from "@/lib/seo";
import HomeShortHero from "@/components/sections/HomeShortHero";
import TalkToSara from "@/components/sections/TalkToSara";
import HomeStoryGallery from "@/components/sections/HomeStoryGallery";
import HomeBenefits from "@/components/sections/HomeBenefits";
import HomeWhoFor from "@/components/sections/HomeWhoFor";
import CreateYourReceptionist from "@/components/sections/CreateYourReceptionist";
import HomeFaq from "@/components/sections/HomeFaq";
import HomeClose from "@/components/sections/HomeClose";
import SeoHubLinks from "@/components/sections/SeoHubLinks";
import { ServiceSchema, SoftwareApplicationSchema } from "@/components/ui/json-ld";

export const metadata = createPageMetadata({
  title: DEFAULT_TITLE,
  description:
    "Smart AI Solutions builds an AI receptionist and AI voice agent that answers calls, books appointments, and texts confirmation — for small businesses worldwide.",
  path: "/",
});

/**
 * Homepage: hero → story (the problem, in pictures) → Talk to Sara →
 * benefits → who it’s for → create-your-receptionist demo → FAQ → CTA.
 * Long-form SEO lives on /services/*, /industries/*, /faq, /how-it-works.
 */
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
      <HomeStoryGallery />
      <TalkToSara />
      <HomeBenefits />
      <HomeWhoFor />
      <SeoHubLinks title="AI receptionist for your business" />
      <CreateYourReceptionist />
      <HomeFaq />
      <HomeClose />
    </>
  );
}

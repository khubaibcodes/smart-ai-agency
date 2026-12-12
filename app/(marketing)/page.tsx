import { createPageMetadata, DEFAULT_TITLE } from "@/lib/seo";
import HomeShortHero from "@/components/sections/HomeShortHero";
import TalkToSara from "@/components/sections/TalkToSara";
import HomeBenefits from "@/components/sections/HomeBenefits";
import HomeWhoFor from "@/components/sections/HomeWhoFor";
import HomeClose from "@/components/sections/HomeClose";

export const metadata = createPageMetadata({
  title: DEFAULT_TITLE,
  description:
    "AI that answers after hours, books appointments, and texts confirmations. Talk to Sara — hear a real booking call demo.",
  path: "/",
});

/**
 * Clean short homepage: hero → Talk to Sara (audio) → 3 benefits → who it’s for → CTA.
 * Long-form content lives on /services, /about, /contact.
 */
export default function HomePage() {
  return (
    <>
      <HomeShortHero />
      <TalkToSara />
      <HomeBenefits />
      <HomeWhoFor />
      <HomeClose />
    </>
  );
}

import { createPageMetadata } from "@/lib/seo";
import PageHero from "@/components/sections/PageHero";
import TeamSection from "@/components/sections/TeamSection";
import MissionSection from "@/components/sections/MissionSection";
import CTASection from "@/components/sections/CTASection";

export const metadata = createPageMetadata({
  title: "About Smart AI Solutions",
  description:
    "Palmerston North, New Zealand studio building AI voice agents and AI receptionists that book appointments after hours — available worldwide.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <PageHero
        art="orb"
        action={["/contact", "Contact the team"]}
        title="About Smart AI Solutions"
        description="Two engineers in Palmerston North, New Zealand. Real builds — AI that answers the phone and books the work, available worldwide."
      />
      <MissionSection />
      <TeamSection />
      <CTASection />
    </>
  );
}

import { createPageMetadata } from "@/lib/seo";
import PageHero from "@/components/sections/PageHero";
import TeamSection from "@/components/sections/TeamSection";
import MissionSection from "@/components/sections/MissionSection";
import CTASection from "@/components/sections/CTASection";

export const metadata = createPageMetadata({
  title: "About",
  description: "The team behind Smart AI Solutions — AI agents and AI-integrated websites.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="About Smart AI"
        description="Two engineers. Real builds. AI that answers the phone and books the work."
      />
      <MissionSection />
      <TeamSection />
      <CTASection />
    </>
  );
}

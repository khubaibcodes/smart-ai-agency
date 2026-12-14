import { createPageMetadata } from "@/lib/seo";
import { AEO_FAQ_ITEMS } from "@/lib/constants/aeo";
import PageHero from "@/components/sections/PageHero";
import FaqSection from "@/components/sections/FaqSection";
import CTASection from "@/components/sections/CTASection";
import SectionBadge from "@/components/ui/section-badge";
import { BreadcrumbSchema } from "@/components/ui/json-ld";

export const metadata = createPageMetadata({
  title: "AI Receptionist FAQ",
  description:
    "What is an AI receptionist? Can AI book appointments? Cost, dental, New Zealand, SMS confirmation — answered for search and AI overviews.",
  path: "/faq",
});

export default function FaqPage() {
  return (
    <>
      <BreadcrumbSchema trail={[{ name: "FAQ", path: "/faq" }]} />
      <PageHero
        badge={<SectionBadge>AEO FAQ</SectionBadge>}
        title="AI receptionist & voice agent FAQ"
        description="Direct answers to questions people ask Google, ChatGPT, and Perplexity about AI that answers the phone and books appointments."
      />
      <FaqSection
        items={AEO_FAQ_ITEMS}
        schema
        title={
          <>
            Common <span className="gradient-text">questions</span>
          </>
        }
        subtitle="Written for humans and answer engines — short, factual, quotable."
        className="bg-brand-bg"
      />
      <CTASection />
    </>
  );
}

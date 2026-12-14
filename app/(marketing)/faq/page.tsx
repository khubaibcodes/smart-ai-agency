import { createPageMetadata } from "@/lib/seo";
import { AEO_FAQ_ITEMS } from "@/lib/constants/aeo";
import PageHero from "@/components/sections/PageHero";
import FaqSection from "@/components/sections/FaqSection";
import CTASection from "@/components/sections/CTASection";
import SectionBadge from "@/components/ui/section-badge";
import { BreadcrumbSchema } from "@/components/ui/json-ld";

export const metadata = createPageMetadata({
  title: "AI Voice Receptionist FAQ | How AI Voice Agents Book Appointments",
  description:
    "Answers to common questions about AI voice receptionists. How they book appointments, cost, after-hours coverage, and whether they work for small businesses.",
  path: "/faq",
});

export default function FaqPage() {
  return (
    <>
      <BreadcrumbSchema trail={[{ name: "FAQ", path: "/faq" }]} />
      <PageHero
        badge={<SectionBadge>AEO FAQ</SectionBadge>}
        title="AI voice receptionist FAQ"
        description="Direct answers people ask Google, ChatGPT, and Perplexity about AI voice agents that answer after hours and book appointments."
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

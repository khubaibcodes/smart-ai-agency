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
    "Smart AI Solutions answers how an AI receptionist and AI voice agent book appointments, what after-hours coverage costs, and when it fits a small business.",
  path: "/faq",
});

export default function FaqPage() {
  return (
    <>
      <BreadcrumbSchema trail={[{ name: "FAQ", path: "/faq" }]} />
      <PageHero
        art="chat"
        badge={<SectionBadge>Help centre</SectionBadge>}
        title="AI voice receptionist FAQ"
        description="Find out how Sara answers calls, books appointments and handles after-hours enquiries."
      />
      <FaqSection
        items={AEO_FAQ_ITEMS}
        schema
        title={
          <>
            Common <span className="gradient-text">questions</span>
          </>
        }
        subtitle="Explore setup, pricing and everyday calls."
        className="bg-brand-bg"
      />
      <CTASection />
    </>
  );
}

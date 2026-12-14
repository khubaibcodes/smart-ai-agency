import { createPageMetadata } from "@/lib/seo";
import PageHero from "@/components/sections/PageHero";
import BentoServices from "@/components/sections/BentoServices";
import SystemFlowSection from "@/components/sections/SystemFlowSection";
import BookingWebsites from "@/components/sections/BookingWebsites";
import IndustriesSection from "@/components/sections/IndustriesSection";
import FaqSection from "@/components/sections/FaqSection";
import CTASection from "@/components/sections/CTASection";

export const metadata = createPageMetadata({
  title: "AI Services — Voice, WhatsApp & Automation",
  description:
    "AI voice agents, AI receptionist, WhatsApp booking, email agents, document AI, and workflow automation from Smart AI Solutions.",
  path: "/services",
});

/** Detailed catalogue moved off the homepage. */
export default function ServicesPage() {
  return (
    <>
      <PageHero
        title="Everything we build"
        description="AI voice agents and receptionists first — plus WhatsApp, email, documents, and workflows behind Sara."
      />
      <BentoServices />
      <SystemFlowSection />
      <BookingWebsites />
      <IndustriesSection />
      <FaqSection
        schema={false}
        subtitle="Project questions — see /faq for AI receptionist answers."
      />
      <CTASection />
    </>
  );
}

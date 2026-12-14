import { createPageMetadata } from "@/lib/seo";
import PageHero from "@/components/sections/PageHero";
import SeoHubLinks from "@/components/sections/SeoHubLinks";
import BentoServices from "@/components/sections/BentoServices";
import SystemFlowSection from "@/components/sections/SystemFlowSection";
import BookingWebsites from "@/components/sections/BookingWebsites";
import IndustriesSection from "@/components/sections/IndustriesSection";
import FaqSection from "@/components/sections/FaqSection";
import CTASection from "@/components/sections/CTASection";

export const metadata = createPageMetadata({
  title: "AI Agents for Business — Voice, WhatsApp & Automation",
  description:
    "AI voice receptionist, WhatsApp AI agents, email agents, document AI, custom AI agents, and automation for small business from Smart AI Solutions.",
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
      <SeoHubLinks />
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

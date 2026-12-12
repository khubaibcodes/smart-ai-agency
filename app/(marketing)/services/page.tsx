import { createPageMetadata } from "@/lib/seo";
import PageHero from "@/components/sections/PageHero";
import BentoServices from "@/components/sections/BentoServices";
import SystemFlowSection from "@/components/sections/SystemFlowSection";
import BookingWebsites from "@/components/sections/BookingWebsites";
import IndustriesSection from "@/components/sections/IndustriesSection";
import FaqSection from "@/components/sections/FaqSection";
import CTASection from "@/components/sections/CTASection";

export const metadata = createPageMetadata({
  title: "Services",
  description:
    "Voice AI, WhatsApp, email, websites, documents, and workflow automation — the full Smart AI Solutions catalogue.",
  path: "/services",
});

/** Detailed catalogue moved off the homepage. */
export default function ServicesPage() {
  return (
    <>
      <PageHero
        title="Everything we build"
        description="Deep dive into the agents and systems behind Sara — voice, messaging, booking sites, and more."
      />
      <BentoServices />
      <SystemFlowSection />
      <BookingWebsites />
      <IndustriesSection />
      <FaqSection subtitle="Questions before you start a project." />
      <CTASection />
    </>
  );
}

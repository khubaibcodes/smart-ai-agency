import { createPageMetadata } from "@/lib/seo";
import HeroSection from "@/components/sections/HeroSection";
import TechBar from "@/components/sections/TechBar";
import SystemFlowSection from "@/components/sections/SystemFlowSection";
import BentoServices from "@/components/sections/BentoServices";
import BookingWebsites from "@/components/sections/BookingWebsites";
import IndustriesSection from "@/components/sections/IndustriesSection";
import ExamplesSection from "@/components/sections/ExamplesSection";
import WorkflowGraph from "@/components/sections/WorkflowGraph";
import ClaudeSection from "@/components/sections/ClaudeSection";
import ResourcesSection from "@/components/sections/ResourcesSection";
import CTASection from "@/components/sections/CTASection";

export const metadata = createPageMetadata({
  title: "Smart AI Solutions | AI Solutions for Every Business",
  description:
    "AI solutions for every business — voice agents, WhatsApp, email, websites, documents, and workflow automation that answer, book, and clear admin around the clock.",
  path: "/",
});

/**
 * Story arc: promise → tech proof → how the system flows → full catalogue →
 * websites deep-dive → industries → pipeline → examples → Claude → CTA.
 */
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <TechBar />
      <SystemFlowSection />
      <BentoServices />
      <BookingWebsites />
      <IndustriesSection />
      <WorkflowGraph />
      <ExamplesSection />
      <ClaudeSection />
      <CTASection />
      <ResourcesSection />
    </>
  );
}

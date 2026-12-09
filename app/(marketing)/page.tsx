import { createPageMetadata, DEFAULT_TITLE } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import HeroSection from "@/components/sections/HeroSection";
import TechBar from "@/components/sections/TechBar";
import VoiceDemo from "@/components/sections/VoiceDemo";
import SystemFlowSection from "@/components/sections/SystemFlowSection";
import SectionHeader from "@/components/ui/section-header";
import { Button } from "@/components/ui/button";
import BentoServices from "@/components/sections/BentoServices";
import BookingWebsites from "@/components/sections/BookingWebsites";
import IndustriesSection from "@/components/sections/IndustriesSection";
import ExamplesSection from "@/components/sections/ExamplesSection";
import WorkflowGraph from "@/components/sections/WorkflowGraph";
import ClaudeSection from "@/components/sections/ClaudeSection";
import ResourcesSection from "@/components/sections/ResourcesSection";
import FaqSection from "@/components/sections/FaqSection";
import CTASection from "@/components/sections/CTASection";

export const metadata = createPageMetadata({
  title: DEFAULT_TITLE,
  description:
    "AI solutions for every business — voice agents, WhatsApp, email, websites, documents, and workflow automation that answer, book, and clear admin around the clock.",
  path: "/",
});

/**
 * Story arc: promise → tech → live voice demo → system map → catalogue →
 * websites → industries → pipeline → examples → Claude → FAQ → CTA.
 */
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <TechBar />

      {/* Voice is the service clients ask for by name, so the homepage lets
          visitors try it before it explains anything else. */}
      <section id="demo" className="scroll-mt-[var(--navbar-h)] section-padding">
        <div className="container-site">
          <SectionHeader
            title={
              <>
                The call you just <span className="gradient-text">missed</span>
              </>
            }
            subtitle="Pick a business like yours and play the call through. Scripted demo — the same shape as the calls a live agent handles."
          />
          <div className="mx-auto max-w-5xl">
            <VoiceDemo />
          </div>
          <div className="mt-10 text-center">
            <Button asChild variant="outline" size="lg" className="rounded-full">
              <Link href="/voice-agents">
                How voice agents work
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <SystemFlowSection />
      <BentoServices />
      <BookingWebsites />
      <IndustriesSection />
      <WorkflowGraph />
      <ExamplesSection />
      <ClaudeSection />
      {/* The FAQ carries this page's FAQPage markup — the questions an answer
          engine is most likely to quote, on the URL most likely to be cited.
          /contact shows the same questions for visitors but leaves the schema
          to this page so the two don't compete for the same query. */}
      <FaqSection subtitle="The questions we get asked before every project starts." />
      <CTASection />
      <ResourcesSection />
    </>
  );
}

import { createPageMetadata, DEFAULT_TITLE } from "@/lib/seo";
import CinematicHero from "@/components/sections/CinematicHero";
import TechBar from "@/components/sections/TechBar";
import VoiceDemo from "@/components/sections/VoiceDemo";
import SystemFlowSection from "@/components/sections/SystemFlowSection";
import SectionHeader from "@/components/ui/section-header";
import BentoServices from "@/components/sections/BentoServices";
import BookingWebsites from "@/components/sections/BookingWebsites";
import IndustriesSection from "@/components/sections/IndustriesSection";
import WorkflowGraph from "@/components/sections/WorkflowGraph";
import AgentTraceSignature from "@/components/sections/AgentTraceSignature";
import ExamplesSection from "@/components/sections/ExamplesSection";
import ClaudeSection from "@/components/sections/ClaudeSection";
import TeamSection from "@/components/sections/TeamSection";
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
 * Scrollcraft chaptered live-surface:
 * curiosity → recognition → confidence → clarity → substance → PEAK trace → trust → resolve.
 * All prior messaging/demos kept; depth + signature move added.
 */
export default function HomePage() {
  return (
    <>
      <CinematicHero />
      <TechBar />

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
          <div className="mx-auto max-w-5xl depth-stage">
            <div className="panel depth-card overflow-hidden p-2 sm:p-3">
              <VoiceDemo />
            </div>
          </div>
        </div>
      </section>

      <SystemFlowSection />
      <BentoServices />
      <BookingWebsites />
      <IndustriesSection />
      <WorkflowGraph />
      <AgentTraceSignature />
      <ExamplesSection />
      <ClaudeSection />
      <div id="about" className="scroll-mt-[var(--navbar-h)]">
        <TeamSection />
      </div>
      <FaqSection subtitle="The questions we get asked before every project starts." />
      <CTASection />
      <ResourcesSection />
    </>
  );
}

import Image from "next/image";
import Link from "next/link";
import { createPageMetadata } from "@/lib/seo";
import PageHero from "@/components/sections/PageHero";
import SeoHubLinks from "@/components/sections/SeoHubLinks";
import SystemFlowSection from "@/components/sections/SystemFlowSection";
import BookingWebsites from "@/components/sections/BookingWebsites";
import IndustriesSection from "@/components/sections/IndustriesSection";
import ServiceDirectory from "@/components/sections/ServiceDirectory";
import FaqSection from "@/components/sections/FaqSection";
import CTASection from "@/components/sections/CTASection";
import HowSaraWorks from "@/components/sections/HowSaraWorks";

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
        art="stack"
        action={["#solutions", "Explore services"]}
        title="Less admin. More time for clients."
        description="Start with the calls or messages you miss. Connect bookings, email and documents as your business grows."
        points={[
          "Sara answers the calls you can’t take",
          "Replies to WhatsApp messages and arranges bookings",
          "Set up and looked after by our team",
        ]}
      />
      <section id="solutions" className="container-site studio-options">
        {[
          [
            "phone",
            "AI receptionist",
            "Answer calls and book appointments while you work.",
            "ai-receptionist",
          ],
          [
            "orb",
            "Voice agents",
            "Qualify new enquiries and route callers to your team.",
            "voice-ai-agents",
          ],
          [
            "chat",
            "WhatsApp agents",
            "Reply to customer messages and arrange bookings.",
            "whatsapp-ai-agents",
          ],
        ].map(([art, name, copy, path]) => (
          <Link key={path} href={"/services/" + path}>
            <Image
              unoptimized
              alt=""
              width={108}
              height={108}
              src={"/sara/" + art + ".webp"}
            />
            <h2>{name} ↗</h2>
            <p>{copy}</p>
          </Link>
        ))}
      </section>
      <HowSaraWorks />
      <ServiceDirectory />
      <details className="sara-extra">
        <summary>Explore workflows, booking websites and industries</summary>
        <SystemFlowSection />
        <BookingWebsites />
        <IndustriesSection />
      </details>
      <FaqSection
        schema={false}
        subtitle="How projects work, from setup to ongoing support."
      />
      <SeoHubLinks />
      <CTASection />
    </>
  );
}

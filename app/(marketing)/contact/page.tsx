import { Mail } from "lucide-react";
import { AGENCY } from "@/lib/constants";
import { createPageMetadata } from "@/lib/seo";
import DiscoveryCalendar from "@/components/sections/DiscoveryCalendar";
import ContactForm from "@/components/forms/ContactForm";
import ContactDetails from "@/components/common/ContactDetails";
import FaqSection from "@/components/sections/FaqSection";
import PageHero from "@/components/sections/PageHero";
import SectionBadge from "@/components/ui/section-badge";
import { BreadcrumbSchema } from "@/components/ui/json-ld";

export const metadata = createPageMetadata({
  title: "Book a Free Discovery Call",
  description:
    "Contact Smart AI Solutions to book a free 30-minute discovery call about AI voice agents, AI receptionists, and after-hours booking.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <BreadcrumbSchema trail={[{ name: "Contact", path: "/contact" }]} />
      <PageHero
        art="chat"
        action={["#book", "Choose a time"]}
        badge={
          <SectionBadge>
            <Mail className="size-4" />
            Get in Touch
          </SectionBadge>
        }
        title={
          <>
            What takes up <span className="gradient-text">your time?</span>
          </>
        }
        description={`Book a ${AGENCY.discoveryCall} or drop us a message. We respond ${AGENCY.responseTime}.`}
        points={[
          "Pick a time below, or send a message",
          `We reply ${AGENCY.responseTime}`,
          "Bring one call you often miss, and we’ll show how Sara handles it",
        ]}
      />

      <DiscoveryCalendar />
      <section id="enquiry" className="studio-contact section-padding">
        <div className="container-site">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-start">
            <div className="text-center lg:text-left">
              <h2 className="text-3xl font-bold">
                We&apos;d love to{" "}
                <span className="gradient-text">hear from you</span>
              </h2>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                Whether you have a fully scoped project or just a problem
                you&apos;re trying to solve — reach out. We&apos;ll listen, ask
                the right questions, and tell you honestly how AI can (and
                can&apos;t) help.
              </p>
              <ContactDetails className="mt-8" />
            </div>

            <div className="mx-auto min-w-0 w-full max-w-xl max-lg:order-first lg:max-w-none">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      {/* Visible for anyone who scrolls here, but the FAQPage markup lives on
          the homepage: one set of questions, marked up on one URL. */}
      <FaqSection schema={false} />
    </>
  );
}

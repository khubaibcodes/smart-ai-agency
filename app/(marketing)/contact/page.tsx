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
  title: "Book a Free Call About Sara",
  description:
    "Book a free 30-minute call or send a message about the calls your business misses. Khubaib reads every one and replies within one working day.",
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
            Tell us about <span className="gradient-text">the calls you miss</span>
          </>
        }
        description={`Book a ${AGENCY.discoveryCall} or send a message. Khubaib reads every one and replies ${AGENCY.responseTime}.`}
        points={[
          "Times are shown in your own time zone",
          "Bring one call you often miss, and we’ll show how Sara would answer it",
        ]}
      />

      <DiscoveryCalendar />
      <section id="enquiry" className="studio-contact section-padding">
        <div className="container-site">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-start">
            <div className="text-center lg:text-left">
              <h2 className="text-3xl font-bold">
                Prefer to <span className="gradient-text">write?</span>
              </h2>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                Tell us what your business does and which calls you miss. If
                Sara isn&apos;t right for it, we&apos;ll say so.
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

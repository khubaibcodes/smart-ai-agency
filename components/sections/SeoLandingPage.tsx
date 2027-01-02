import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { SeoLandingContent } from "@/lib/constants/aeo";
import { HOW_SARA_WORKS } from "@/lib/constants/home";
import PageHero from "@/components/sections/PageHero";
import HomeStoryGallery from "@/components/sections/HomeStoryGallery";
import SaraVideo from "@/components/sections/SaraVideo";
import HomePricing from "@/components/sections/HomePricing";
import HowSaraWorks from "@/components/sections/HowSaraWorks";
import FaqSection from "@/components/sections/FaqSection";
import CTASection from "@/components/sections/CTASection";
import SectionBadge from "@/components/ui/section-badge";
import { Button } from "@/components/ui/button";
import { BreadcrumbSchema, ServiceSchema } from "@/components/ui/json-ld";

/** Lean SEO/AEO landing — short copy, answer-first, internal links, schema. */
export default function SeoLandingPage({
  content,
  serviceName,
  showStory = false,
  showVideo = false,
}: {
  content: SeoLandingContent;
  serviceName?: string;
  /** Centered photo story — used where the missed-call problem should be visible. */
  showStory?: boolean;
  /**
   * The one-minute film, directly under the hero. Opt-in: it is the same
   * 3.4 MB download on every page that shows it, and it only earns that on a
   * page whose job is explaining how Sara works.
   */
  showVideo?: boolean;
}) {
  const pricing = content.path === "/pricing";
  const howItWorks = content.path === "/how-it-works";
  // The How it works page shows its own numbered sections as the steps; phone
  // pages get the shared three steps. Pages about price or WhatsApp skip them.
  const noSteps = ["/pricing", "/ai-receptionist-cost", "/services/whatsapp-ai-agents"];
  const steps = howItWorks
    ? content.sections.map((section) => ({
        heading: section.heading.replace(/^\d+\.\s*/, ""),
        body: section.body,
      }))
    : noSteps.includes(content.path)
      ? undefined
      : HOW_SARA_WORKS.steps;
  const art: Record<string, string> = {
    "/pricing": "coins",
    "/industries/home-services": "hvac",
    "/industries/salons-gyms": "gym",
    "/services/whatsapp-ai-agents": "chat",
    "/services/ai-receptionist": "phone",
    "/how-it-works": "calendar",
    "/ai-receptionist-nz": "phone",
    "/ai-receptionist-cost": "coins",
  };
  return (
    <>
      <BreadcrumbSchema
        trail={[
          ...(content.path.startsWith("/services/")
            ? [{ name: "Services", path: "/services" }]
            : content.path.startsWith("/industries/")
              ? [{ name: "Services", path: "/services" }]
              : []),
          { name: content.badge, path: content.path },
        ]}
      />
      {serviceName ? (
        <ServiceSchema
          id={content.path.replace(/\W+/g, "-")}
          name={serviceName}
          description={content.lead}
          path={content.path}
        />
      ) : null}

      <PageHero
        art={art[content.path]}
        action={
          pricing
            ? ["#pricing", "See prices"]
            : ["/contact#book", "Book a free call"]
        }
        badge={<SectionBadge>{content.badge}</SectionBadge>}
        title={content.h1}
        description={content.lead}
        points={content.bullets}
      />

      {showVideo ? <SaraVideo /> : null}

      {steps ? (
        <HowSaraWorks
          steps={steps}
          heading={howItWorks ? "What happens on every call" : undefined}
          eyebrow={howItWorks ? "Step by step" : undefined}
        />
      ) : null}
      {pricing && <HomePricing />}
      {showStory ? <HomeStoryGallery /> : null}

      {!pricing && (
        <section className="studio-details py-12 md:py-16">
          <div className="container-site max-w-3xl">
            <p className="rounded-2xl border border-brand-primary/20 bg-brand-primary/[0.06] px-5 py-4 text-base leading-relaxed text-[var(--brand-text)] md:text-lg">
              <span className="mono-label mb-2 block text-brand-primary">
                At a glance
              </span>
              {content.answerFirst}
            </p>
            {content.checked ? (
              <p className="mt-3 text-sm text-muted-foreground">
                Facts checked on{" "}
                <time dateTime={content.checked}>
                  {new Date(content.checked + "T00:00:00Z").toLocaleDateString("en-NZ", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                </time>
              </p>
            ) : null}

            <div className="mt-10 space-y-8">
              {(howItWorks ? [] : content.sections).map((section) => (
                <div key={section.heading}>
                  <h2 className="text-xl font-bold tracking-tight md:text-2xl">
                    {section.heading}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground md:text-base">
                    {section.body}
                  </p>
                  {section.table ? (
                    <div className="mt-4 overflow-x-auto rounded-2xl border border-border">
                      <table className="w-full text-left text-sm md:text-base">
                        <thead className="bg-brand-primary/[0.06]">
                          <tr>
                            {section.table.head.map((cell) => (
                              <th key={cell} scope="col" className="px-4 py-3 font-semibold">
                                {cell}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {section.table.rows.map(([first, ...rest]) => (
                            <tr key={first} className="border-t border-border">
                              <th scope="row" className="px-4 py-3 font-semibold">
                                {first}
                              </th>
                              {rest.map((cell) => (
                                <td key={cell} className="px-4 py-3">
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : null}
                  {section.source ? (
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                      Source: {section.source}
                    </p>
                  ) : null}
                  {section.link ? (
                    <Link
                      href={section.link.href}
                      className="mt-2 inline-flex min-h-11 items-center font-semibold text-brand-primary underline-offset-4 hover:underline"
                    >
                      {section.link.label} →
                    </Link>
                  ) : null}
                </div>
              ))}
            </div>


            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="rounded-full">
                <Link href="/contact#book">
                  Book a Free Call
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full"
              >
                <Link href="/#talk-to-sara">Hear a sample call</Link>
              </Button>
            </div>

            <nav className="mt-14" aria-label="Related pages">
              <p className="mono-label">Related</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {content.related.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-11 items-center rounded-full bg-brand-primary px-4 text-sm font-semibold text-white shadow-sm shadow-brand-primary/20 transition-colors hover:bg-brand-primary-dark"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </section>
      )}
      {content.faqs?.length ? (
        <FaqSection items={content.faqs} schema subtitle="Straight answers." />
      ) : null}

      <CTASection />
    </>
  );
}

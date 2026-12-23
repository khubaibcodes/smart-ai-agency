import { BUDGET_OPTIONS } from "@/lib/constants";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import type { SeoLandingContent } from "@/lib/constants/aeo";
import PageHero from "@/components/sections/PageHero";
import HomeStoryGallery from "@/components/sections/HomeStoryGallery";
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
}: {
  content: SeoLandingContent;
  serviceName?: string;
  /** Centered photo story — used where the missed-call problem should be visible. */
  showStory?: boolean;
}) {
  const pricing = content.path === "/pricing";
  const art: Record<string, string> = {
    "/pricing": "coins",
    "/industries/dental": "dental",
    "/industries/home-services": "hvac",
    "/industries/salons-gyms": "salon",
    "/services/whatsapp-ai-agents": "chat",
    "/services/ai-receptionist": "phone",
    "/how-it-works": "calendar",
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
            ? ["#budgets", "See setup budgets"]
            : ["/contact#book", "Book a free call"]
        }
        badge={<SectionBadge>{content.badge}</SectionBadge>}
        title={content.h1}
        description={content.lead}
      />

      {pricing && (
        <section className="container-site studio-pricing" id="budgets">
          <h2>One-time setup in USD</h2>
          <p>
            Choose a budget for your quote. We’ll check number availability in your country and price monthly calls and messages separately.
          </p>
          <div className="studio-options">
            {BUDGET_OPTIONS.filter((option) => option.value !== "unsure").map(
              (option) => {
                const [name, amount] = option.label.split(" — ");
                return (
                  <Link
                    key={option.value}
                    href={"/contact?budget=" + option.value + "#enquiry"}
                  >
                    <b>{name}</b>
                    <strong>{amount}</strong>
                    <span>Request a quote ↗</span>
                  </Link>
                );
              },
            )}
          </div>
          <Link href="/contact?budget=unsure#enquiry">
            Unsure which range fits? Talk to us →
          </Link>
        </section>
      )}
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

            <div className="mt-10 space-y-8">
              {content.sections.map((section) => (
                <div key={section.heading}>
                  <h2 className="text-xl font-bold tracking-tight md:text-2xl">
                    {section.heading}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground md:text-base">
                    {section.body}
                  </p>
                </div>
              ))}
            </div>

            {content.bullets?.length ? (
              <ul className="mt-10 grid gap-3 sm:grid-cols-2">
                {content.bullets.map((item) => (
                  <li
                    key={item}
                    className="panel flex items-start gap-3 bg-card px-4 py-3 text-sm"
                  >
                    <Check
                      className="mt-0.5 size-4 shrink-0 text-brand-primary"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : null}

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

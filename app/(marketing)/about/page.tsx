import Link from "next/link";
import { AGENCY, TEAM_MEMBERS, TEAM_PHONES } from "@/lib/constants";
import { createPageMetadata } from "@/lib/seo";
import PageHero from "@/components/sections/PageHero";
import TeamSection from "@/components/sections/TeamSection";
import MissionSection from "@/components/sections/MissionSection";
import CTASection from "@/components/sections/CTASection";
import HowSaraWorks from "@/components/sections/HowSaraWorks";

export const metadata = createPageMetadata({
  title: "About Smart AI Solutions",
  description:
    "Smart AI Solutions sets up Sara, an AI receptionist for small businesses. Meet the founder and team in New Zealand and Pakistan, and see how to reach us.",
  path: "/about",
});

const FACTS: [string, React.ReactNode][] = [
  ["What we do", "We set up AI receptionists that answer calls, take messages and book appointments for small businesses."],
  ["Our product", "Sara, an AI receptionist for phone calls and WhatsApp messages."],
  ["Founder", TEAM_MEMBERS[0].name],
  ["Where we work", `${AGENCY.location.full}. We work with businesses in any country.`],
  ["First step", `A ${AGENCY.discoveryCall}.`],
  [
    "Contact",
    <>
      <a className="text-blue-700" href={`mailto:${AGENCY.email}`}>{AGENCY.email}</a>
      {TEAM_PHONES.map((phone) => (
        <span key={phone.id}>
          {" · "}
          <a className="text-blue-700" href={`tel:${phone.tel}`}>{phone.international}</a>
        </span>
      ))}
    </>,
  ],
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        art="orb"
        action={["/contact", "Contact the team"]}
        title="About Smart AI Solutions"
        description="A small remote team in Pakistan and New Zealand. We set up Sara, an AI receptionist that answers the phone and books the work for small businesses in any country."
        points={[
          "You talk to the people who build your setup",
          "A free 30-minute call before anything is built",
          "A fixed written quote before you commit",
        ]}
      />
      <section className="container-site py-14" aria-labelledby="facts">
        <div className="mx-auto max-w-3xl">
          <h2 id="facts" className="text-2xl font-bold">{AGENCY.name} at a glance</h2>
          <dl className="mt-5 divide-y divide-border">
            {FACTS.map(([term, detail]) => (
              <div key={term} className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr]">
                <dt className="font-semibold">{term}</dt>
                <dd className="text-muted-foreground">{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <HowSaraWorks heading="What we set up for you" />
      <MissionSection />
      <TeamSection />
      <section className="container-site py-12">
        <div className="mx-auto max-w-3xl border border-[var(--hairline-strong)] bg-white p-8">
          <h2 className="text-2xl font-bold">Inside our own booking process</h2>
          <p className="my-4">Our team works across time zones. To avoid back-and-forth emails, our site shows you local appointment times and holds your choice for 15 minutes. When you confirm by email, the calendar reserves your slot and alerts our team. The same private link lets you cancel.</p>
          <Link className="font-semibold text-blue-700" href="/contact#book">See the live calendar →</Link>
        </div>
      </section>
      <CTASection />
    </>
  );
}

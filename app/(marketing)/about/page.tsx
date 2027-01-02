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
    "Meet the two people in Pakistan who build Sara, an AI receptionist for small businesses that miss calls while they’re working.",
  path: "/about",
});

const FACTS: [string, React.ReactNode][] = [
  ["What we do", "We set up an AI receptionist that takes the calls small businesses can’t answer."],
  ["Our product", "Sara. She asks what the caller needs and sends you a note."],
  ["Founder", TEAM_MEMBERS[0].name],
  ["Where we are", `We’re in ${AGENCY.location.country} and work remotely with businesses overseas.`],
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
        title="A small team in Pakistan, building one useful thing"
        description="We make Sara, an AI receptionist for small businesses that miss calls while they’re working."
        points={[
          "You talk to the people who build your setup",
          "A free 30-minute call before anything is built",
          "Everything in writing before you pay",
        ]}
      />
      <section className="container-site pt-14" aria-labelledby="story">
        <div className="mx-auto max-w-3xl space-y-4 text-lg leading-relaxed text-slate-700">
          <h2 id="story" className="text-2xl font-bold text-[var(--brand-text)]">Our story</h2>
          <p>A plumber can’t answer the phone with both hands under a sink. We think the caller should still get a polite answer, and the plumber should still get the details. That’s the whole idea behind Sara.</p>
          <p>We’re new, and we work remotely with businesses in other countries. We don’t have an office in yours, and we’d rather tell you now than have you find out later.</p>
        </div>
      </section>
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
          <h2 className="text-2xl font-bold">How booking a call with us works</h2>
          <p className="my-4">Our calendar shows you times in your own time zone and holds your choice for 15 minutes. You confirm from the email we send, and the same private link lets you cancel.</p>
          <Link className="font-semibold text-blue-700" href="/contact#book">Choose a time →</Link>
        </div>
      </section>
      <CTASection />
    </>
  );
}

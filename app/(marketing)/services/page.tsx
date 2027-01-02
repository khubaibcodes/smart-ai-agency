import Image from "next/image";
import Link from "next/link";
import { createPageMetadata } from "@/lib/seo";
import PageHero from "@/components/sections/PageHero";
import HowSaraWorks from "@/components/sections/HowSaraWorks";
import PilotScope from "@/components/sections/PilotScope";
import SeoHubLinks from "@/components/sections/SeoHubLinks";
import FaqSection from "@/components/sections/FaqSection";
import CTASection from "@/components/sections/CTASection";

export const metadata = createPageMetadata({
  title: "Sara, an AI Receptionist for Small Business",
  description:
    "Smart AI Solutions sets up Sara, an AI receptionist that takes the calls you can’t answer and sends you a note. We also build websites and automations.",
  path: "/services",
});

const CARDS = [
  {
    art: "phone",
    name: "Sara for your phone",
    copy: "What she asks, what you get, and how we test her with you first.",
    href: "/services/ai-receptionist",
  },
  {
    art: "chat",
    name: "How it works",
    copy: "You forward the call, Sara takes the details, and you ring back.",
    href: "/how-it-works",
  },
  {
    art: "coins",
    name: "What it costs",
    copy: "One setup price and one monthly price, both in writing.",
    href: "/pricing",
  },
];

export default function ServicesPage() {
  return (
    <>
      <PageHero
        art="orb"
        action={["#solutions", "See what Sara does"]}
        title="Sara takes the calls you can’t"
        description="She asks what the caller needs and sends you a note, so you can ring back ready."
        points={[
          "You keep your number",
          "You choose the questions she asks",
          "Set up and looked after by the people who built her",
        ]}
      />
      <section id="solutions" className="container-site studio-options">
        {CARDS.map(({ art, name, copy, href }) => (
          <Link key={href} href={href}>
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
      <PilotScope />
      <section className="container-site py-14 text-center text-lg">
        <p>
          We also build websites and automations.{" "}
          <Link
            className="font-semibold text-blue-700 underline-offset-4 hover:underline"
            href="/contact#enquiry"
          >
            Ask us
          </Link>
          .
        </p>
      </section>
      <FaqSection schema={false} subtitle="Before you get in touch." />
      <SeoHubLinks />
      <CTASection />
    </>
  );
}

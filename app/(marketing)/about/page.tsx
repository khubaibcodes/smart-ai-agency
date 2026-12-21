import Link from "next/link";
import { createPageMetadata } from "@/lib/seo";
import PageHero from "@/components/sections/PageHero";
import TeamSection from "@/components/sections/TeamSection";
import MissionSection from "@/components/sections/MissionSection";
import CTASection from "@/components/sections/CTASection";

export const metadata = createPageMetadata({
  title: "About Smart AI Solutions",
  description:
    "Remote team serving clients worldwide, building AI voice agents and AI receptionists that book appointments after hours — available worldwide.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <PageHero
        art="orb"
        action={["/contact", "Contact the team"]}
        title="About Smart AI Solutions"
        description="A remote team in Pakistan and New Zealand serving clients worldwide. Real builds — AI that answers the phone and books the work, available worldwide."
      />
      <MissionSection />
      <TeamSection />
      <section className="container-site py-12">
        <div className="mx-auto max-w-3xl rounded-3xl bg-blue-50 p-8">
          <h2 className="text-2xl font-bold">Inside our own booking process</h2>
          <p className="my-4">Our team works across time zones. To avoid back-and-forth emails, our site shows you local appointment times and holds your choice for 15 minutes. When you confirm by email, the calendar reserves your slot and alerts our team. The same private link lets you cancel.</p>
          <Link className="font-semibold text-blue-700" href="/contact#book">See the live calendar →</Link>
        </div>
      </section>
      <CTASection />
    </>
  );
}

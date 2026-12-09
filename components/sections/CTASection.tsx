import Link from "next/link";
import { AGENCY } from "@/lib/constants";
import { Magnetic } from "@/components/ui/motion-primitives";
import { Button } from "@/components/ui/button";

export default function CTASection() {
  return (
    <section
      id="contact"
      className="section-padding scroll-mt-[var(--navbar-h)] bg-gradient-to-br from-brand-primary/15 via-brand-bg to-brand-bg-2"
    >
      <div className="container-site text-center">
        <h2 className="text-3xl font-bold tracking-[-0.02em] md:text-[2.6rem]">
          Ready for AI that actually helps?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
          Tell us what&apos;s eating your week — calls, messages, bookings, or admin. We&apos;ll
          map a simple plan and say honestly what AI can take off you. Book a{" "}
          {AGENCY.discoveryCall}.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Magnetic className="w-full sm:w-auto">
            <Button asChild size="lg" variant="white" className="w-full rounded-full sm:w-auto">
              <Link href="/contact">Book a Free Call</Link>
            </Button>
          </Magnetic>
          <Button asChild size="lg" variant="outline" className="w-full rounded-full sm:w-auto">
            <Link href="/contact">Get a Custom Quote</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

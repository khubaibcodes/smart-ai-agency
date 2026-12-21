import Link from "next/link";
import { AGENCY } from "@/lib/constants";
import { Magnetic } from "@/components/ui/motion-primitives";
import { Button } from "@/components/ui/button";

export default function CTASection() {
  return (
    <section
      id="contact"
      className="studio-close section-padding"
    >
      <div className="container-site text-center">
        <h2 className="text-3xl font-bold tracking-[-0.02em] md:text-[2.6rem]">
          Which call would you like Sara to take?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
          Bring a real example to your {AGENCY.discoveryCall}. We’ll walk through how it could work.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Magnetic className="w-full sm:w-auto">
            <Button asChild size="lg" variant="white" className="w-full rounded-full sm:w-auto">
              <Link href="/contact#book">Book a Free Call</Link>
            </Button>
          </Magnetic>
          <Button asChild size="lg" variant="outline" className="w-full rounded-full sm:w-auto">
            <Link href="/#talk-to-sara">Hear a sample call</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

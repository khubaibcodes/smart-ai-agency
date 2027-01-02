import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Magnetic } from "@/components/ui/motion-primitives";
import { Button } from "@/components/ui/button";

export default function HomeClose() {
  return (
    <section id="contact" className="scroll-mt-[var(--navbar-h)] py-10 md:py-14">
      <div className="container-site">
        <div className="panel depth-card relative mx-auto max-w-3xl overflow-hidden bg-card px-5 py-10 text-center sm:px-10 sm:py-12 md:py-14">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(165,223,255,0.45),transparent_55%)]"
            aria-hidden="true"
          />
          <p className="relative mono-label">Next step</p>
          <h2 className="relative mx-auto mt-4 max-w-xl text-2xl font-bold leading-tight tracking-[-0.02em] sm:text-3xl md:text-[2.5rem]">
            Tell us about a call you often miss.
          </h2>
          <p className="relative mx-auto mt-3 max-w-md text-sm text-muted-foreground">
            We’ll show you how Sara would answer it, and you can decide if it’s useful.
          </p>
          <div className="relative mt-8 flex justify-center">
            <Magnetic className="w-full sm:w-auto">
              <Button
                asChild
                size="lg"
                className="h-12 w-full rounded-full px-8 shadow-lg shadow-brand-primary/25 sm:w-auto"
              >
                <Link href="/contact#book">
                  Book a free call
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </Magnetic>
          </div>
        </div>
      </div>
    </section>
  );
}

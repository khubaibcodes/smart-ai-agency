import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HOME_SHORT } from "@/lib/constants/saraDemo";
import { Magnetic } from "@/components/ui/motion-primitives";
import { Button } from "@/components/ui/button";

export default function HomeClose() {
  return (
    <section id="contact" className="scroll-mt-[var(--navbar-h)] py-20 md:py-28">
      <div className="container-site">
        <div className="panel depth-card relative mx-auto max-w-3xl overflow-hidden px-6 py-12 text-center sm:px-10 md:py-14">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(217,161,91,0.12),transparent_55%)]"
            aria-hidden="true"
          />
          <p className="relative mono-label">Next step</p>
          <h2 className="relative mx-auto mt-4 max-w-xl text-3xl font-bold tracking-[-0.03em] md:text-[2.5rem]">
            {HOME_SHORT.close.question}
          </h2>
          <p className="relative mx-auto mt-3 max-w-md text-sm text-muted-foreground">
            Free 30-minute discovery call. We’ll map the simplest win under $1,000.
          </p>
          <div className="relative mt-8 flex justify-center">
            <Magnetic>
              <Button asChild size="lg" className="rounded-full px-8 shadow-lg shadow-brand-primary/20">
                <Link href={HOME_SHORT.close.cta.href}>
                  {HOME_SHORT.close.cta.label}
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

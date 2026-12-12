import Link from "next/link";
import { HOME_SHORT } from "@/lib/constants/saraDemo";
import { Magnetic } from "@/components/ui/motion-primitives";
import { Button } from "@/components/ui/button";

export default function HomeClose() {
  return (
    <section id="contact" className="scroll-mt-[var(--navbar-h)] py-20 md:py-28">
      <div className="container-site text-center">
        <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-[-0.03em] md:text-[2.6rem]">
          {HOME_SHORT.close.question}
        </h2>
        <div className="mt-8 flex justify-center">
          <Magnetic>
            <Button asChild size="lg" className="rounded-full px-8">
              <Link href={HOME_SHORT.close.cta.href}>{HOME_SHORT.close.cta.label}</Link>
            </Button>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}

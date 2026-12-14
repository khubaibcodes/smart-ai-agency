import Link from "next/link";
import { HOME_FAQ_ITEMS } from "@/lib/constants/aeo";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

/**
 * Homepage FAQ — visible answers for humans + voice search.
 * FAQPage schema lives on /faq so we don't compete with ourselves.
 */
export default function HomeFaq() {
  return (
    <section id="faq" className="scroll-mt-[var(--navbar-h)] py-14 md:py-20">
      <div className="container-site max-w-3xl">
        <p className="text-center mono-label">FAQ</p>
        <h2 className="mx-auto mt-3 max-w-xl text-center text-2xl font-bold tracking-[-0.03em] md:text-3xl">
          What people ask about AI receptionists
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-center text-sm text-muted-foreground">
          Short answers — the same ones answer engines quote. Full list on our{" "}
          <Link href="/faq" className="text-secondary underline-offset-4 hover:underline">
            FAQ page
          </Link>
          .
        </p>
        <Accordion type="single" collapsible className="mt-8 space-y-3">
          {HOME_FAQ_ITEMS.map((item) => (
            <AccordionItem key={item.question} value={item.question}>
              <AccordionTrigger>{item.question}</AccordionTrigger>
              <AccordionContent>{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

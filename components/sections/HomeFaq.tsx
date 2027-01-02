import Link from "next/link";
import { HOME_FAQ_ITEMS } from "@/lib/constants/aeo";
import { FaqSchema } from "@/components/ui/json-ld";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import "./home.css";

/**
 * Homepage FAQ — short AEO answers + FAQPage schema for the home set.
 * Full FAQ catalogue (with its own schema) lives on /faq.
 */
export default function HomeFaq() {
  return (
    <section id="faq" className="home-section">
      <FaqSchema items={HOME_FAQ_ITEMS} />
      <div className="container-site faq-grid">
        <div>
          <h2>Before your first call</h2>
          <p>
            There are more answers on our{" "}
            <Link href="/faq" className="text-link">
              questions page
            </Link>
            .
          </p>
        </div>
        <Accordion type="single" collapsible>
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

import Link from "next/link";
import {
  ArrowUpRight,
  Camera,
  Droplets,
  House,
  Leaf,
  Snowflake,
  Zap,
} from "lucide-react";
import { businessExamples } from "@/lib/constants/businessExamples";
import ExampleCarousel from "./ExampleCarousel";
import "./business-examples.css";

const icons = {
  Plumbing: Droplets,
  Electrical: Zap,
  "Heating and cooling": Snowflake,
  "Carpet cleaning": House,
  Landscaping: Leaf,
  Photography: Camera,
};
const colors = ["#2459d9", "#00756d", "#7645c9", "#ae4057", "#21638e"];

export default function BusinessExamples({
  eyebrow,
  heading = "Calls Sara can take for you",
  lead,
  link = { label: "Try Sara with your website", href: "#create-receptionist" },
}: {
  eyebrow?: string;
  heading?: string;
  lead?: string;
  link?: { label: string; href: string };
} = {}) {
  return (
    <section id="business-examples" aria-labelledby="examples-heading">
      <div className="container-site">
        {eyebrow ? <p className="examples-eyebrow">{eyebrow}</p> : null}
        <h2 id="examples-heading">{heading}</h2>
        <p className="mx-auto mt-4 max-w-xl text-center text-muted-foreground">
          {lead ??
            "These are examples, not customer stories. In each one, you ring back and agree the job yourself."}
        </p>
        <ExampleCarousel>
          {businessExamples.map(([industry, title, body], i) => {
            const Icon = icons[industry];
            return (
              <article className="example-card" key={industry}>
                <header>
                  <span
                    className="example-icon"
                    style={{ backgroundColor: colors[i % colors.length] }}
                  >
                    <Icon size={23} aria-hidden="true" />
                  </span>
                  <div>
                    <p>{industry}</p>
                    <h3>{title}</h3>
                  </div>
                </header>
                <p>{body}</p>
              </article>
            );
          })}
        </ExampleCarousel>
        <Link className="example-link" href={link.href}>
          {link.label}{" "}
          <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

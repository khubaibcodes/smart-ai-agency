import Link from "next/link";
import {
  ArrowUpRight,
  Bike,
  BookOpen,
  Camera,
  Car,
  Dog,
  Droplets,
  Dumbbell,
  Flower2,
  HeartPulse,
  House,
  Leaf,
  PawPrint,
  Scissors,
  Shirt,
  Snowflake,
  Sparkles,
  Zap,
} from "lucide-react";
import { businessExamples } from "@/lib/constants/businessExamples";
import "./business-examples.css";

const icons = {
  "Hair salon": Scissors,
  Plumbing: Droplets,
  "Dental clinic": HeartPulse,
  "Fitness studio": Dumbbell,
  "Auto detailing": Car,
  "Heating & AC": Snowflake,
  "Carpet cleaning": House,
  "Veterinary clinic": PawPrint,
  "Dog grooming": Dog,
  Photography: Camera,
  "Electrical services": Zap,
  "Bike repair": Bike,
  Tutoring: BookOpen,
  Landscaping: Leaf,
  "Pilates studio": Flower2,
  "Window cleaning": Sparkles,
  Tailoring: Shirt,
};
const colors = ["#2459d9", "#00756d", "#7645c9", "#ae4057", "#21638e"];

export default function BusinessExamples() {
  return (
    <section id="business-examples" aria-labelledby="examples-heading">
      <div className="container-site">
        <h2 id="examples-heading">How Sara Helps Businesses</h2>
        <p className="mx-auto mt-4 max-w-xl text-center text-muted-foreground">
          Explore {businessExamples.length} examples of calls Sara could handle
          using your hours, calendar and booking rules.
        </p>
        <div className="example-wall">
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
          <Link
            className="example-card example-link"
            href="#create-receptionist"
          >
            <ArrowUpRight size={32} aria-hidden="true" />
            <strong>What would Sara say to your customers?</strong>
            <span>Try your website →</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

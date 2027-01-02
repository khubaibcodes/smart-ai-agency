import { HOW_SARA_WORKS } from "@/lib/constants/home";
import "./home.css";

type Step = { heading: string; body: string };

/**
 * Three numbered steps that explain the service in plain words. Pages can pass
 * their own steps (How it works does), otherwise the shared copy is used.
 */
export default function HowSaraWorks({
  steps = HOW_SARA_WORKS.steps,
  eyebrow = HOW_SARA_WORKS.eyebrow,
  heading = HOW_SARA_WORKS.heading,
  id = "how-sara-works",
}: {
  steps?: readonly Step[];
  eyebrow?: string;
  heading?: string;
  id?: string;
}) {
  return (
    <section id={id} className="home-section steps-section" aria-labelledby={`${id}-heading`}>
      <div className="container-site">
        <div className="home-section-head">
          <p className="home-eyebrow">{eyebrow}</p>
          <h2 id={`${id}-heading`}>{heading}</h2>
        </div>
        <ol className="steps-row">
          {steps.map((step, i) => (
            <li key={step.heading}>
              <span className="steps-number" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3>{step.heading}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

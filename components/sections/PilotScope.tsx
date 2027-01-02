import { Check, Clock } from "lucide-react";
import { SARA_SCOPE } from "@/lib/constants/content";
import "./home.css";

/** What Sara does now, next to what she doesn't do yet. */
export default function PilotScope() {
  return (
    <section id="what-sara-does" className="home-section" aria-labelledby="scope-heading">
      <div className="container-site">
        <div className="home-section-head">
          <p className="home-eyebrow">What you get</p>
          <h2 id="scope-heading">{SARA_SCOPE.title}</h2>
        </div>
        <div className="home-pricing-grid">
          <div className="price-panel">
            <h3>In the pilot</h3>
            <ul className="price-points">
              {SARA_SCOPE.now.map((item) => (
                <li key={item}>
                  <Check aria-hidden="true" strokeWidth={3} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="price-panel scope-later">
            <h3>Not yet</h3>
            <ul className="price-points">
              {SARA_SCOPE.later.map((item) => (
                <li key={item}>
                  <Clock aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="price-note">{SARA_SCOPE.note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

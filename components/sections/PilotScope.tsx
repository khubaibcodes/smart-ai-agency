import { SARA_SCOPE } from "@/lib/constants/content";
import "./home.css";

/** One form: ticked for what Sara does now, empty for what she doesn't do yet. */
export default function PilotScope() {
  return (
    <section id="what-sara-does" className="home-section" aria-labelledby="scope-heading">
      <div className="container-site scope-grid">
        <h2 id="scope-heading">{SARA_SCOPE.title}</h2>
        <div className="scope-form">
          <h3>She does this now</h3>
          <ul>
            {SARA_SCOPE.now.map((item) => (
              <li key={item} data-on="true">
                <i className="tick" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
          <h3>Not yet</h3>
          <ul>
            {SARA_SCOPE.later.map((item) => (
              <li key={item} data-on="false">
                <i className="tick" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
          <p>{SARA_SCOPE.note}</p>
        </div>
      </div>
    </section>
  );
}

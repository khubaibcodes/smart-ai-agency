import { businessExamples } from "@/lib/constants/businessExamples";
import "./business-examples.css";

/** Example notes by trade, pinned up like message slips. */
export default function BusinessExamples({
  heading,
  lead,
}: {
  heading: string;
  lead: string;
}) {
  return (
    <section id="business-examples" aria-labelledby="examples-heading">
      <div className="container-site">
        <div className="home-section-head">
          <h2 id="examples-heading">{heading}</h2>
          <p>{lead}</p>
        </div>
        <ul className="example-slips" tabIndex={0} aria-labelledby="examples-heading">
          {businessExamples.map(([industry, title, body]) => (
            <li className="slip" key={industry}>
              <h3>{title}</h3>
              <p>{body}</p>
              <b>{industry}</b>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

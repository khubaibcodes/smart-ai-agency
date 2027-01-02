import Link from "next/link";
import { FOUNDER_NOTE, TEAM_MEMBERS } from "@/lib/constants/content";
import "./home.css";

/**
 * A note from the founder. Initials stand in until there is a real, recent
 * photo. Never use a stock or generated one here.
 */
export default function FounderNote() {
  const founder = TEAM_MEMBERS[0];
  return (
    <section className="home-section" aria-labelledby="founder-heading">
      <div className="container-site">
        <div className="founder-note">
          <div className="home-section-head">
            <p className="home-eyebrow">Who you’ll deal with</p>
            <h2 id="founder-heading">{FOUNDER_NOTE.greeting}</h2>
          </div>
          {FOUNDER_NOTE.paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <div className="founder-sign">
            <span aria-hidden="true">{founder.initials}</span>
            <div>
              <b className="block">{founder.name}, founder</b>
              <Link href="/about">Meet the two of us →</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

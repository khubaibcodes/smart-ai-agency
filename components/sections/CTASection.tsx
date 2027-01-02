import Link from "next/link";
import { AGENCY, CALL_LABEL, TEAM_PHONES } from "@/lib/constants";
import PhoneNumber from "@/components/common/PhoneNumber";
import "./home.css";

/**
 * Closing band on inner pages: the next step in plain words, with the team
 * numbers from TEAM_PHONES so a visitor can call straight away.
 */
export default function CTASection() {
  return (
    <section id="contact" className="close-band" aria-labelledby="close-heading">
      <div className="container-site close-band-grid">
        <div>
          <p className="home-eyebrow">Next step</p>
          <h2 id="close-heading">Which call would you like Sara to take?</h2>
          <p>
            Bring one call you often miss to a {AGENCY.discoveryCall}. We’ll show
            you how Sara would answer it, and you can decide if it’s useful.
          </p>
        </div>
        <div className="close-band-actions">
          <Link className="btn-square btn-primary" href="/contact#book">
            Book a free call
          </Link>
          <Link className="btn-square btn-outline" href="/#talk-to-sara">
            Hear a sample call first
          </Link>
          <p className="close-band-call">{CALL_LABEL}</p>
          {TEAM_PHONES.map((phone) => (
            <PhoneNumber
              key={phone.id}
              phone={phone}
              label={phone.id === "primary" ? "Main line" : "Alternate"}
              className="call-number"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

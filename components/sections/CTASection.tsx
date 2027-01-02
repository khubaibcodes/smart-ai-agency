import Link from "next/link";
import { AGENCY, CALL_LABEL, TEAM_PHONES } from "@/lib/constants";
import { HOME_CONTACT } from "@/lib/constants/home";
import PhoneNumber from "@/components/common/PhoneNumber";
import "./home.css";

/**
 * The next step, in plain words: book, ring or write. Closes the home page
 * story and every inner page. Numbers come from TEAM_PHONES.
 */
export default function CTASection() {
  return (
    <section id="contact" className="close-band" aria-labelledby="close-heading">
      <div className="container-site close-band-grid">
        <div>
          <h2 id="close-heading">{HOME_CONTACT.heading}</h2>
          <p>{HOME_CONTACT.lead}</p>
          <div className="close-band-actions">
            <Link className="btn-square btn-slip" href={HOME_CONTACT.book.href}>
              {HOME_CONTACT.book.label}
            </Link>
            <Link className="btn-square btn-outline" href={HOME_CONTACT.message.href}>
              {HOME_CONTACT.message.label}
            </Link>
          </div>
        </div>
        <div>
          <h3>{CALL_LABEL}</h3>
          {TEAM_PHONES.map((phone) => (
            <PhoneNumber
              key={phone.id}
              phone={phone}
              label={phone.id === "primary" ? "Main line" : "Second line"}
              className="call-number"
            />
          ))}
          <p>
            Both numbers are in Pakistan. From anywhere else, dial them with +92. Or email{" "}
            <a href={`mailto:${AGENCY.email}`}>{AGENCY.email}</a>. We reply{" "}
            {AGENCY.responseTime}.
          </p>
        </div>
      </div>
    </section>
  );
}

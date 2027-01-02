import Link from "next/link";
import { Mail } from "lucide-react";
import { AGENCY, CALL_LABEL, TEAM_PHONES } from "@/lib/constants";
import { HOME_CONTACT } from "@/lib/constants/home";
import PhoneNumber from "@/components/common/PhoneNumber";
import "./home.css";

/** Home contact: both team numbers from TEAM_PHONES, plus booking. */
export default function HomeContact() {
  return (
    <section id="contact" className="home-section" aria-labelledby="contact-heading">
      <div className="container-site">
        <div className="home-section-head">
          <p className="home-eyebrow">{HOME_CONTACT.eyebrow}</p>
          <h2 id="contact-heading">{HOME_CONTACT.heading}</h2>
          <p>{HOME_CONTACT.lead}</p>
        </div>
        <div className="home-contact-grid">
          <div className="call-card">
            <h3>{CALL_LABEL}</h3>
            {TEAM_PHONES.map((phone) => (
              <PhoneNumber
                key={phone.id}
                phone={phone}
                label={phone.id === "primary" ? "Main line" : "Alternate"}
                className={
                  phone.id === "primary" ? "call-number is-primary" : "call-number"
                }
              />
            ))}
            <p>Numbers are in Pakistan. Dial them with +92 from outside Pakistan.</p>
          </div>
          <div className="call-card">
            <h3>Book or write to us</h3>
            <Link className="btn-square btn-quiet" href={HOME_CONTACT.book.href}>
              {HOME_CONTACT.book.label}
            </Link>
            <Link className="btn-square btn-quiet" href={HOME_CONTACT.message.href}>
              {HOME_CONTACT.message.label}
            </Link>
            <p>
              <Mail className="mr-2 inline size-4 align-[-2px]" aria-hidden="true" />
              <a className="underline underline-offset-4" href={`mailto:${AGENCY.email}`}>
                {AGENCY.email}
              </a>
              . We reply {AGENCY.responseTime}.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

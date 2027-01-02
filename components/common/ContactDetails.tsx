import { Globe, Mail, MapPin, Phone } from "lucide-react";
import { AGENCY, CALL_LABEL, TEAM_PHONES } from "@/lib/constants";
import WhatsAppIcon from "@/components/ui/whatsapp-icon";
import PhoneNumber from "@/components/common/PhoneNumber";
import { cn } from "@/lib/utils";

type ContactDetailsProps = {
  variant?: "stack" | "list";
  className?: string;
};

/**
 * Business contact details. Both team numbers come from TEAM_PHONES
 * (lib/constants/contact.ts) — never type a number into a component.
 */
export default function ContactDetails({ variant = "stack", className }: ContactDetailsProps) {
  if (variant === "list") {
    return (
      <ul className={cn("space-y-3 text-sm text-muted-foreground", className)}>
        <li className="flex items-start justify-center gap-2 sm:justify-start">
          <Phone className="mt-0.5 size-4 shrink-0 text-brand-primary" aria-hidden="true" />
          <span>
            <span className="block font-semibold text-[var(--brand-text)]">{CALL_LABEL}</span>
            {TEAM_PHONES.map((phone) => (
              <PhoneNumber
                key={phone.id}
                phone={phone}
                className="flex min-h-11 items-center hover:text-brand-primary"
              />
            ))}
          </span>
        </li>
        <li className="flex items-start justify-center gap-2 sm:justify-start">
          <WhatsAppIcon className="mt-0.5 size-4 shrink-0 text-[#25D366]" />
          <a
            href={AGENCY.whatsapp.url}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-brand-primary"
          >
            {AGENCY.whatsapp.label}
          </a>
        </li>
        <li className="flex items-start justify-center gap-2 sm:justify-start">
          <Mail className="mt-0.5 size-4 shrink-0 text-brand-primary" aria-hidden="true" />
          <a href={`mailto:${AGENCY.email}`} className="hover:text-brand-primary">
            {AGENCY.email}
          </a>
        </li>
        <li className="flex items-start justify-center gap-2 sm:justify-start">
          <Globe className="mt-0.5 size-4 shrink-0 text-brand-primary" aria-hidden="true" />
          {AGENCY.availability}
        </li>
        <li className="flex items-start justify-center gap-2 sm:justify-start">
          <MapPin className="mt-0.5 size-4 shrink-0 text-brand-primary" aria-hidden="true" />
          {AGENCY.location.full}
        </li>
      </ul>
    );
  }

  const row = "flex justify-center gap-4 lg:justify-start";
  const icon =
    "flex size-11 shrink-0 items-center justify-center border border-brand-primary/25 bg-brand-primary/10 text-brand-primary";

  return (
    <div className={cn("space-y-5", className)}>
      {/* Phone leads: for an agency selling voice agents, "call us" is the
          proof of the pitch. */}
      <div className={row}>
        <div className={icon}>
          <Phone className="size-5" aria-hidden="true" />
        </div>
        <div>
          <h3 className="font-semibold">{CALL_LABEL}</h3>
          <ul className="text-sm text-muted-foreground">
            {TEAM_PHONES.map((phone) => (
              <li key={phone.id} className="flex min-h-11 items-center gap-2">
                <PhoneNumber
                  phone={phone}
                  className="font-semibold text-[var(--brand-text)] hover:text-brand-primary"
                />
                {phone.id !== "primary" ? <span>· alternate</span> : null}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className={row}>
        <div className={icon}>
          <WhatsAppIcon className="size-5" />
        </div>
        <div>
          <h3 className="font-semibold">WhatsApp</h3>
          <a
            href={AGENCY.whatsapp.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-brand-primary"
          >
            Message us on WhatsApp
          </a>
        </div>
      </div>
      <div className={row}>
        <div className={icon}>
          <Mail className="size-5" aria-hidden="true" />
        </div>
        <div>
          <h3 className="font-semibold">Email us</h3>
          <a
            href={`mailto:${AGENCY.email}`}
            className="inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-brand-primary"
          >
            {AGENCY.email}
          </a>
        </div>
      </div>
      <div className={row}>
        <div className={icon}>
          <Globe className="size-5" aria-hidden="true" />
        </div>
        <div>
          <h3 className="font-semibold">Availability</h3>
          <p className="text-sm text-muted-foreground">{AGENCY.availability}</p>
        </div>
      </div>
      <div className={row}>
        <div className={icon}>
          <MapPin className="size-5" aria-hidden="true" />
        </div>
        <div>
          <h3 className="font-semibold">Location</h3>
          <p className="text-sm text-muted-foreground">{AGENCY.location.full}</p>
        </div>
      </div>
    </div>
  );
}

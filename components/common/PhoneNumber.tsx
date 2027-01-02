"use client";

import { useEffect, useState } from "react";
import type { TeamPhone } from "@/lib/constants/contact";

/**
 * Renders a team number in international format (server and first paint),
 * then switches to the Pakistan display only when the browser's time zone
 * says the visitor is in Pakistan. The `tel:` link never changes.
 */
export default function PhoneNumber({
  phone,
  className,
  label,
}: {
  phone: TeamPhone;
  className?: string;
  /** Optional visible role, shown before the number. */
  label?: string;
}) {
  const [local, setLocal] = useState(false);

  useEffect(() => {
    // Reading the zone is a one-off after mount; it never changes mid-visit.
    const detect = () => {
      try {
        const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        setLocal(zone === "Asia/Karachi");
      } catch {
        // Unknown location: keep the international format.
      }
    };
    detect();
  }, []);

  return (
    <a
      href={`tel:${phone.tel}`}
      className={className}
      aria-label={`${phone.role}: ${phone.international}`}
    >
      {label ? <small>{label}</small> : null}
      <span>{local ? phone.pakistan : phone.international}</span>
    </a>
  );
}

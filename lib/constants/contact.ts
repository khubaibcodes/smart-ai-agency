/**
 * Team phone numbers — the one place they are defined.
 *
 * Every business contact surface (contact page, footer, home contact block,
 * JSON-LD, llms.txt) reads from here, so a change lands everywhere at once.
 * Display international format by default: visitor location is unknown on the
 * server, and `+92` dials correctly from anywhere. `PhoneNumber` swaps to the
 * Pakistan display only when the browser reports a Pakistan time zone.
 *
 * WhatsApp is deliberately not attached to these numbers. Add it only after
 * WhatsApp support on that number has been verified.
 */
export type TeamPhone = {
  id: "primary" | "alternate";
  role: string;
  /** Local display for visitors in Pakistan. */
  pakistan: string;
  /** Default display. */
  international: string;
  /** E.164 for `tel:` links. */
  tel: string;
};

export const CALL_LABEL = "Call our team";

export const TEAM_PHONES: readonly TeamPhone[] = [
  {
    id: "primary",
    role: "Call our team",
    pakistan: "0308 1365193",
    international: "+92 308 1365193",
    tel: "+923081365193",
  },
  {
    id: "alternate",
    role: "Alternate number",
    pakistan: "0318 8967935",
    international: "+92 318 8967935",
    tel: "+923188967935",
  },
] as const;

export const PRIMARY_PHONE = TEAM_PHONES[0];

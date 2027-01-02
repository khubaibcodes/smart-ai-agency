/**
 * Homepage copy, ordered by the four questions a busy owner asks:
 * What does Sara do? Can I hear a call? What will it cost? How do I reach you?
 */
export const HOME_HERO = {
  kicker: "AI receptionist for small businesses",
  headline: "Who answers when your team is already with a customer?",
  subline:
    "Hear Sara take a call, check the schedule, and book an appointment while your team keeps working.",
  cta: "Hear Sara answer a call",
  /** Which existing scripted call the hero plays. */
  demoId: "dental",
  demoLabel: "Scripted dental demo",
  /**
   * The three moments of the dental script, in the caller's words and Sara's.
   * `at` matches the turn timings in SARA_BUSINESS_DEMOS so each one lights up
   * when the recording reaches it.
   */
  moments: [
    { label: "Caller asks for", value: "Tomorrow at 10 PM", at: 0 },
    { label: "Sara offers", value: "Tomorrow morning, inside the 9 to 5 opening hours", at: 4.9 },
    { label: "Booked", value: "Cleaning · tomorrow at 10:00 AM", at: 25.12 },
  ],
} as const;

export const HOME_USE_CASES = {
  eyebrow: "Business use cases",
  heading: "Calls Sara can take for your business",
  lead: "Sara works from your hours, your calendar and your booking rules. Here are the calls owners ask us about most.",
} as const;

export const HOME_PRICING = {
  eyebrow: "Pricing",
  heading: "What will it cost?",
  lead: "A one-time setup, then a monthly price based on your calls. You get a fixed written quote before you commit.",
} as const;

export const HOME_CONTACT = {
  eyebrow: "Contact",
  heading: "Talk to the team that sets Sara up",
  lead: "Call us, or book a free 30-minute call and bring a call you often miss.",
  book: { label: "Book a free call", href: "/contact#book" },
  message: { label: "Send a message", href: "/contact#enquiry" },
} as const;

/**
 * The three steps every page uses to explain the service. Same facts as the
 * How it works page: you keep your number, calendar booking is optional.
 */
export const HOW_SARA_WORKS = {
  eyebrow: "How it works",
  heading: "Three steps, and you keep your number",
  steps: [
    {
      heading: "You divert the calls you miss",
      body: "Callers ring the number they already know. Calls you can’t answer go to Sara instead of voicemail.",
    },
    {
      heading: "Sara answers and asks your questions",
      body: "She follows your hours, services and booking rules. With a connected calendar she offers times you’ve marked as free.",
    },
    {
      heading: "You get the booking or a clear note",
      body: "The appointment lands in your calendar, or you get the caller’s name, number and what they need.",
    },
  ],
} as const;

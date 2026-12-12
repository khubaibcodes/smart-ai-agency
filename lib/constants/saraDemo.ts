/** Talk to Sara — audio booking demo (scripted, labelled in UI). */

export const SARA_DEMO = {
  agentName: "Sara",
  callerLabel: "Caller",
  audioSrc: "/sara-dental-demo.mp3",
  context: "Dental practice · after hours",
  disclaimer: "Scripted demo — same flow as live agents.",
  button: {
    idle: "Talk to Sara",
    calling: "Calling…",
    inProgress: "Call in progress",
    ended: "Play again",
  },
  turns: [
    {
      speaker: "caller" as const,
      text: "Hi, I'd like to book a dental cleaning. Do you have anything tomorrow morning?",
      /** Approx start time in seconds for speaker highlight while audio plays. */
      at: 0,
    },
    {
      speaker: "agent" as const,
      text: "I do. Tomorrow at 10 AM works for a cleaning. Shall I book that for you?",
      at: 6.2,
    },
    {
      speaker: "caller" as const,
      text: "Yes please. My name is John Smith.",
      at: 12.4,
    },
    {
      speaker: "agent" as const,
      text: "Perfect, John. You're booked for a cleaning tomorrow at 10 AM. I've texted you the confirmation and the address.",
      at: 16.8,
    },
  ],
  confirmation: {
    title: "Booking confirmed",
    lines: ["John Smith — Cleaning", "Tomorrow at 10:00 AM", "Confirmation sent via SMS"],
  },
} as const;

export const HOME_SHORT = {
  eyebrow: "AI that answers the phone",
  headline: "Never miss another booking.",
  subline: "Sara answers after hours, books the job, and texts the confirmation — while you sleep.",
  primaryCta: { label: "Talk to Sara", href: "#talk-to-sara" },
  secondaryCta: { label: "Book a Free Call", href: "/contact" },
  benefits: [
    {
      title: "Answers every call",
      body: "First ring, nights and weekends — no voicemail.",
    },
    {
      title: "Books the calendar",
      body: "Real availability, real appointments, no double-booking.",
    },
    {
      title: "Confirms by SMS",
      body: "Caller leaves with a text — you wake up to a full day.",
    },
  ],
  whoFor: [
    { label: "Clinics", line: "Dental, physio, medical" },
    { label: "Trades", line: "Garages, builders, home services" },
    { label: "Salons", line: "Hair, beauty, wellness" },
    { label: "Any booking business", line: "If the phone matters, it fits" },
  ],
  close: {
    question: "What would you stop missing tomorrow?",
    cta: { label: "Book a Free Call", href: "/contact" },
  },
} as const;

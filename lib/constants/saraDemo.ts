/** Talk to Sara — multi-business audio booking demos (scripted, labelled in UI). */

export type SaraSpeaker = "caller" | "agent";

export type SaraDemoTurn = {
  speaker: SaraSpeaker;
  text: string;
  /** Approx start time in seconds for speaker highlight while audio plays. */
  at: number;
};

export type SaraBusinessDemo = {
  id: string;
  label: string;
  context: string;
  idleHint: string;
  audioSrc: string;
  turns: SaraDemoTurn[];
  confirmation: {
    title: string;
    lines: string[];
  };
};

export const SARA_DEMO_META = {
  agentName: "Sara",
  callerLabel: "Caller",
  disclaimer: "Scripted demo — same flow as live agents.",
  button: {
    idle: "Talk to Sara",
    calling: "Calling…",
    inProgress: "Call in progress",
    ended: "Play again",
  },
} as const;

/** Dental / Gym / HVAC — each with a full dual-voice booking call. */
export const SARA_BUSINESS_DEMOS: SaraBusinessDemo[] = [
  {
    id: "dental",
    label: "Dental",
    context: "Dental practice · after hours",
    idleHint: "After-hours dental cleaning. Press the button to hear the full call.",
    audioSrc: "/sara-dental-demo.mp3",
    turns: [
      {
        speaker: "caller",
        text: "Hi, I'd like to book a dental cleaning. Do you have anything tomorrow morning?",
        at: 0,
      },
      {
        speaker: "agent",
        text: "I do. Tomorrow at 10 AM works for a cleaning. Shall I book that for you?",
        at: 6.22,
      },
      {
        speaker: "caller",
        text: "Yes please. My name is John Smith.",
        at: 13.05,
      },
      {
        speaker: "agent",
        text: "Perfect, John. You're booked for a cleaning tomorrow at 10 AM. I've texted you the confirmation and the address.",
        at: 17.19,
      },
    ],
    confirmation: {
      title: "Booking confirmed",
      lines: ["John Smith — Cleaning", "Tomorrow at 10:00 AM", "Confirmation sent via SMS"],
    },
  },
  {
    id: "gym",
    label: "Gym",
    context: "Fitness gym · after hours",
    idleHint: "After-hours gym tour. Press the button to hear the full call.",
    audioSrc: "/sara-gym-demo.mp3",
    turns: [
      {
        speaker: "caller",
        text: "Hi, I'd like to book a gym tour and start a membership. Do you have anything tomorrow evening?",
        at: 0,
      },
      {
        speaker: "agent",
        text: "I do. Tomorrow at 6 PM works for a tour with a trainer. Shall I book that for you?",
        at: 7.21,
      },
      {
        speaker: "caller",
        text: "Yes please. My name is Maya Chen.",
        at: 14.71,
      },
      {
        speaker: "agent",
        text: "Perfect, Maya. You're booked for a gym tour tomorrow at 6 PM. I've texted you the confirmation and the address.",
        at: 18.87,
      },
    ],
    confirmation: {
      title: "Booking confirmed",
      lines: ["Maya Chen — Gym tour", "Tomorrow at 6:00 PM", "Confirmation sent via SMS"],
    },
  },
  {
    id: "hvac",
    label: "HVAC",
    context: "HVAC service · after hours",
    idleHint: "After-hours AC service call. Press the button to hear the full call.",
    audioSrc: "/sara-hvac-demo.mp3",
    turns: [
      {
        speaker: "caller",
        text: "Hi, my AC isn't cooling. Can someone come out tomorrow morning?",
        at: 0,
      },
      {
        speaker: "agent",
        text: "I can. Tomorrow at 9 AM is open for a service call. Shall I book that for you?",
        at: 6.13,
      },
      {
        speaker: "caller",
        text: "Yes please. My name is Chris Rivera.",
        at: 13.6,
      },
      {
        speaker: "agent",
        text: "Perfect, Chris. You're booked for an HVAC service call tomorrow at 9 AM. I've texted you the confirmation and the address.",
        at: 17.82,
      },
    ],
    confirmation: {
      title: "Booking confirmed",
      lines: ["Chris Rivera — AC service", "Tomorrow at 9:00 AM", "Confirmation sent via SMS"],
    },
  },
];

/** Prefer SARA_BUSINESS_DEMOS + SARA_DEMO_META — kept for stray imports. */
export const SARA_DEMO = {
  agentName: SARA_DEMO_META.agentName,
  callerLabel: SARA_DEMO_META.callerLabel,
  audioSrc: SARA_BUSINESS_DEMOS[0].audioSrc,
  context: SARA_BUSINESS_DEMOS[0].context,
  disclaimer: SARA_DEMO_META.disclaimer,
  button: SARA_DEMO_META.button,
  turns: SARA_BUSINESS_DEMOS[0].turns,
  confirmation: SARA_BUSINESS_DEMOS[0].confirmation,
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
    { label: "Gyms", line: "Fitness, memberships, tours" },
    { label: "Trades", line: "HVAC, garages, home services" },
    { label: "Any booking business", line: "If the phone matters, it fits" },
  ],
  close: {
    question: "What would you stop missing tomorrow?",
    cta: { label: "Book a Free Call", href: "/contact" },
  },
} as const;

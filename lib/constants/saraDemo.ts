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

/** Dental / Gym / HVAC — longer natural dual-voice booking negotiations. */
export const SARA_BUSINESS_DEMOS: SaraBusinessDemo[] = [
  {
    id: "dental",
    label: "Dental",
    context: "Dental practice · after hours",
    idleHint: "After-hours dental cleaning — hear Sara handle a real booking negotiation.",
    audioSrc: "/sara-dental-demo.mp3",
    turns: [
      {
        speaker: "caller",
        text: "Hey — I'd like to book a dental cleaning. Can I come in tomorrow at 10 PM?",
        at: 0,
      },
      {
        speaker: "agent",
        text: "Thanks for calling. We're open nine to five, so 10 at night isn't available. I do have openings tomorrow morning though.",
        at: 4.9,
      },
      {
        speaker: "caller",
        text: "Oh right, yeah that makes sense. What about 10 AM?",
        at: 12.94,
      },
      {
        speaker: "agent",
        text: "Ten AM is open for a cleaning. Want me to hold that for you?",
        at: 17.08,
      },
      {
        speaker: "caller",
        text: "Yeah, please. Name's John Smith.",
        at: 21.47,
      },
      {
        speaker: "agent",
        text: "Got it, John. You're booked tomorrow at 10 for a cleaning. Please arrive about ten minutes early — I've just texted you the confirmation and the address.",
        at: 25.12,
      },
      {
        speaker: "caller",
        text: "Perfect, thanks.",
        at: 34.39,
      },
      {
        speaker: "agent",
        text: "You're welcome. See you tomorrow.",
        at: 36.56,
      },
    ],
    confirmation: {
      title: "Booking confirmed",
      lines: [
        "John Smith — Cleaning",
        "Tomorrow at 10:00 AM",
        "Arrive 10 minutes early · SMS sent",
      ],
    },
  },
  {
    id: "gym",
    label: "Gym",
    context: "Fitness gym · after hours",
    idleHint: "After-hours gym tour — hear Sara negotiate hours and lock the booking.",
    audioSrc: "/sara-gym-demo.mp3",
    turns: [
      {
        speaker: "caller",
        text: "Hi — I want to book a gym tour and maybe start a membership. Can I come tomorrow at 10 PM?",
        at: 0,
      },
      {
        speaker: "agent",
        text: "Thanks for calling. Tours run until eight, so ten at night won't work. I've got a trainer free tomorrow evening though.",
        at: 5.62,
      },
      {
        speaker: "caller",
        text: "Okay, cool. What times do you have?",
        at: 13.26,
      },
      {
        speaker: "agent",
        text: "Five-thirty or six PM. Six is usually quieter if you want a proper walkthrough.",
        at: 16.91,
      },
      {
        speaker: "caller",
        text: "Six PM works. I'm Maya Chen.",
        at: 21.69,
      },
      {
        speaker: "agent",
        text: "Perfect, Maya. You're booked for a tour tomorrow at six. Come a few minutes early — I've texted the confirmation and the front-desk details.",
        at: 25.39,
      },
      {
        speaker: "caller",
        text: "Awesome, thank you.",
        at: 34.46,
      },
      {
        speaker: "agent",
        text: "Anytime. See you tomorrow evening.",
        at: 36.56,
      },
    ],
    confirmation: {
      title: "Booking confirmed",
      lines: [
        "Maya Chen — Gym tour + membership",
        "Tomorrow at 6:00 PM",
        "Arrive a few minutes early · SMS sent",
      ],
    },
  },
  {
    id: "hvac",
    label: "HVAC",
    context: "HVAC service · after hours",
    idleHint: "After-hours AC call — hear Sara correct hours and book a service slot.",
    audioSrc: "/sara-hvac-demo.mp3",
    turns: [
      {
        speaker: "caller",
        text: "Hey, my AC isn't cooling at all. Can someone come out tomorrow at 10 PM?",
        at: 0,
      },
      {
        speaker: "agent",
        text: "Sorry you're dealing with that. Service calls run nine to five, so 10 at night isn't a bookable slot. I can get someone out tomorrow during the day.",
        at: 5.33,
      },
      {
        speaker: "caller",
        text: "Alright — what about tomorrow morning then?",
        at: 14.48,
      },
      {
        speaker: "agent",
        text: "I've got ten AM open for an AC service call. Shall I book that?",
        at: 17.2,
      },
      {
        speaker: "caller",
        text: "Yes please. Chris Rivera.",
        at: 22.14,
      },
      {
        speaker: "agent",
        text: "Booked, Chris. Tech is down for ten AM tomorrow. I've texted the confirmation — they'll call when they're about twenty minutes out.",
        at: 25.36,
      },
      {
        speaker: "caller",
        text: "Great, appreciate it.",
        at: 33.7,
      },
      {
        speaker: "agent",
        text: "You're welcome. Hang tight until tomorrow.",
        at: 35.88,
      },
    ],
    confirmation: {
      title: "Booking confirmed",
      lines: [
        "Chris Rivera — AC service",
        "Tomorrow at 10:00 AM",
        "Tech window noted · SMS sent",
      ],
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

export type StoryBeat = {
  src: string;
  alt: string;
  label: string;
  /** One centered line the visitor can feel. */
  line: string;
};

/**
 * Homepage story, in the order a customer lives it:
 * hands full → booking lands → after hours → junk never reaches you.
 * The photos already carry the confirmation card; copy stays one line.
 */
export const STORY_BEATS: StoryBeat[] = [
  {
    src: "/images/story-plumber.jpg",
    label: "Plumbing",
    line: "You’re under the sink. The next job is already booked.",
    alt: "Plumber repairing pipes under a kitchen sink while an AI receptionist books a 2:30 PM burst-pipe job",
  },
  {
    src: "/images/story-dentist.jpg",
    label: "Dental",
    line: "You’re with a patient. Tomorrow at 10 is confirmed.",
    alt: "Dentist treating a patient while an AI voice receptionist books a cleaning for tomorrow at 10 AM",
  },
  {
    src: "/images/story-physio.jpg",
    label: "Physio",
    line: "Mid-session. Wednesday at 11 is on the calendar.",
    alt: "Physiotherapist treating a patient while an AI receptionist books a Wednesday 11 AM session",
  },
  {
    src: "/images/story-salon.jpg",
    label: "Salon",
    line: "Scissors in your hand. Friday at 3 is taken.",
    alt: "Salon stylist cutting hair while an AI receptionist books a Friday 3 PM haircut",
  },
  {
    src: "/images/story-hvac.jpg",
    label: "HVAC",
    line: "You’re on the ladder. Today at 4 is covered.",
    alt: "HVAC technician repairing an outdoor unit while an AI answering service books an emergency repair for 4 PM",
  },
  {
    src: "/images/story-mechanic.jpg",
    label: "Auto",
    line: "Hands in the engine. Saturday at 9 is confirmed.",
    alt: "Mechanic working under a car hood while an AI phone agent books a Saturday 9 AM service",
  },
  {
    src: "/images/story-after-hours.jpg",
    label: "After hours",
    line: "The office is dark. 11:42 on Sunday still gets an answer.",
    alt: "Empty dental reception at night with a desk phone and a note that the AI receptionist answered at 11:42 pm Sunday",
  },
  {
    src: "/images/story-spam.jpg",
    label: "Real calls only",
    line: "The scam call ends before it ever finds you.",
    alt: "Electrician at a panel while an AI receptionist blocks a spam robocall so it never reaches him",
  },
];

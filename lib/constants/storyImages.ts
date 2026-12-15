export type StoryBeat = {
  src: string;
  alt: string;
  label: string;
  /** Short headline beside the photo. */
  line: string;
  /** What the screen is showing, placed to the right of the image. */
  note: string;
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
    line: "You’re under the sink.",
    note: "Burst pipe, 2:30 PM. Sara booked the job while you worked.",
    alt: "Plumber repairing pipes under a kitchen sink while an AI receptionist books a 2:30 PM burst-pipe job",
  },
  {
    src: "/images/story-dentist.jpg",
    label: "Dental",
    line: "You’re with a patient.",
    note: "Cleaning tomorrow at 10 AM, confirmed before you put the tools down.",
    alt: "Dentist treating a patient while an AI voice receptionist books a cleaning for tomorrow at 10 AM",
  },
  {
    src: "/images/story-salon.jpg",
    label: "Salon",
    line: "Scissors are in your hand.",
    note: "Haircut Friday at 3 PM. The receptionist took the call.",
    alt: "Salon stylist cutting hair while an AI receptionist books a Friday 3 PM haircut",
  },
  {
    src: "/images/story-hvac.jpg",
    label: "HVAC",
    line: "You’re on the ladder.",
    note: "Emergency repair today at 4 PM, handled while you were on the job.",
    alt: "HVAC technician repairing an outdoor unit while an AI answering service books an emergency repair for 4 PM",
  },
  {
    src: "/images/story-mechanic.jpg",
    label: "Auto",
    line: "Hands are in the engine.",
    note: "Service Saturday at 9 AM. Answered and booked while you worked.",
    alt: "Mechanic working under a car hood while an AI phone agent books a Saturday 9 AM service",
  },
  {
    src: "/images/story-after-hours.jpg",
    label: "After hours",
    line: "The office is dark.",
    note: "Answered at 11:42 pm on Sunday. Details sent to you.",
    alt: "Empty dental reception at night with a desk phone and a note that the AI receptionist answered at 11:42 pm Sunday",
  },
  {
    src: "/images/story-spam.jpg",
    label: "Real calls only",
    line: "A scam call comes in.",
    note: "Robocall caught and ended. It never reached you.",
    alt: "Electrician at a panel while an AI receptionist blocks a spam robocall so it never reaches him",
  },
];
